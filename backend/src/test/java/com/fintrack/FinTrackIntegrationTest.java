package com.fintrack;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FinTrackIntegrationTest {

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper mapper;

    private record AuthPair(String token, String email) {}

    private AuthPair registerUser(String name) throws Exception {
        String email = "user-" + UUID.randomUUID() + "@fintrack.test";
        String body = mapper.writeValueAsString(Map.of(
                "fullName", name,
                "email", email,
                "password", "SecurePass123!",
                "currency", "INR"
        ));
        MvcResult res = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();
        JsonNode json = mapper.readTree(res.getResponse().getContentAsString());
        return new AuthPair(json.get("token").asText(), email);
    }

    private JsonNode getCategories(String token, String type) throws Exception {
        MvcResult res = mvc.perform(get("/api/categories")
                        .param("type", type)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        return mapper.readTree(res.getResponse().getContentAsString());
    }

    @Test
    void unauthenticatedRequestsAreRejected() throws Exception {
        mvc.perform(get("/api/dashboard"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/transactions"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void authLifecycleValidationAndDuplicateEmail() throws Exception {
        AuthPair user = registerUser("Aarav Patel");

        // Duplicate email rejected
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "fullName", "Duplicate",
                                "email", user.email(),
                                "password", "SecurePass123!",
                                "currency", "INR"
                        ))))
                .andExpect(status().isConflict());

        // Bad password rejected
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "email", user.email(),
                                "password", "WrongPassword!"
                        ))))
                .andExpect(status().isUnauthorized());

        // Valid login succeeds
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "email", user.email(),
                                "password", "SecurePass123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value(user.email()));

        // /me returns user
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + user.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Aarav Patel"));
    }

    @Test
    void endToEndFinanceWorkflowBudgetsSavingsRecurringAndReports() throws Exception {
        AuthPair user = registerUser("Priya Sharma");
        String token = user.token();
        LocalDate today = LocalDate.now();

        JsonNode incomeCats = getCategories(token, "INCOME");
        JsonNode expenseCats = getCategories(token, "EXPENSE");
        String salaryCatId = incomeCats.get(0).get("id").asText();
        String foodCatId = expenseCats.get(0).get("id").asText();

        // Negative amount rejected
        mvc.perform(post("/api/transactions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", foodCatId,
                                "type", "EXPENSE",
                                "amount", -50,
                                "transactionDate", today.toString(),
                                "paymentMethod", "CARD",
                                "description", "Invalid negative"
                        ))))
                .andExpect(status().isBadRequest());

        // Category/type mismatch rejected
        mvc.perform(post("/api/transactions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", salaryCatId,
                                "type", "EXPENSE",
                                "amount", 100,
                                "transactionDate", today.toString(),
                                "paymentMethod", "CARD",
                                "description", "Wrong category type"
                        ))))
                .andExpect(status().isBadRequest());

        // Create income
        mvc.perform(post("/api/transactions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", salaryCatId,
                                "type", "INCOME",
                                "amount", 100000.00,
                                "transactionDate", today.toString(),
                                "paymentMethod", "BANK_TRANSFER",
                                "description", "Monthly Salary"
                        ))))
                .andExpect(status().isCreated());

        // Create expense
        MvcResult expRes = mvc.perform(post("/api/transactions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", foodCatId,
                                "type", "EXPENSE",
                                "amount", 2500.50,
                                "transactionDate", today.toString(),
                                "paymentMethod", "UPI",
                                "description", "Team Dinner"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String expenseId = mapper.readTree(expRes.getResponse().getContentAsString()).get("id").asText();

        // Dashboard reflects exact math
        mvc.perform(get("/api/dashboard")
                        .param("month", String.valueOf(today.getMonthValue()))
                        .param("year", String.valueOf(today.getYear()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalIncome").value(100000.0))
                .andExpect(jsonPath("$.totalExpenses").value(2500.5))
                .andExpect(jsonPath("$.availableBalance").value(97499.5));

        // Update expense and confirm dashboard recalculates
        mvc.perform(put("/api/transactions/" + expenseId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", foodCatId,
                                "type", "EXPENSE",
                                "amount", 4000.00,
                                "transactionDate", today.toString(),
                                "paymentMethod", "CARD",
                                "description", "Updated Team Dinner"
                        ))))
                .andExpect(status().isOk());

        mvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableBalance").value(96000.0));

        // Create budget and check spent/remaining
        mvc.perform(post("/api/budgets")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", foodCatId,
                                "month", today.getMonthValue(),
                                "year", today.getYear(),
                                "limitAmount", 5000.00
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.spentAmount").value(4000.0))
                .andExpect(jsonPath("$.remainingAmount").value(1000.0))
                .andExpect(jsonPath("$.status").value("WARNING"));

        // Duplicate budget rejected
        mvc.perform(post("/api/budgets")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", foodCatId,
                                "month", today.getMonthValue(),
                                "year", today.getYear(),
                                "limitAmount", 6000.00
                        ))))
                .andExpect(status().isConflict());

        // Safe category deletion blocked while referenced
        mvc.perform(delete("/api/categories/" + foodCatId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict());

        // Savings goal + contribution over-limit enforcement
        MvcResult goalRes = mvc.perform(post("/api/savings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "title", "Emergency Fund",
                                "targetAmount", 10000.00,
                                "deadline", today.plusMonths(6).toString(),
                                "allowOverContribution", false
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String goalId = mapper.readTree(goalRes.getResponse().getContentAsString()).get("id").asText();

        // Exceeds target -> rejected
        mvc.perform(post("/api/savings/" + goalId + "/contributions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "amount", 12000.00,
                                "contributionDate", today.toString(),
                                "note", "Too much"
                        ))))
                .andExpect(status().isBadRequest());

        // Valid contribution -> succeeds
        MvcResult contribRes = mvc.perform(post("/api/savings/" + goalId + "/contributions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "amount", 4000.00,
                                "contributionDate", today.toString(),
                                "note", "First deposit"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.currentAmount").value(4000.0))
                .andExpect(jsonPath("$.remainingAmount").value(6000.0))
                .andReturn();
        String contribId = mapper.readTree(contribRes.getResponse().getContentAsString())
                .get("recentContributions").get(0).get("id").asText();

        // Delete contribution reverts balance
        mvc.perform(delete("/api/savings/contributions/" + contribId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentAmount").value(0.0));

        // Recurring duplicate-safe generation
        mvc.perform(post("/api/recurring")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "categoryId", foodCatId,
                                "title", "Monthly Meal Plan",
                                "type", "EXPENSE",
                                "amount", 1500.00,
                                "paymentMethod", "CARD",
                                "frequency", "MONTHLY",
                                "startDate", today.toString(),
                                "active", true
                        ))))
                .andExpect(status().isCreated());

        // First run generates 1 transaction
        mvc.perform(post("/api/recurring/run-due")
                        .param("upToDate", today.toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.generatedCount").value(1));

        // Second run generates 0 (no duplicate!)
        mvc.perform(post("/api/recurring/run-due")
                        .param("upToDate", today.toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.generatedCount").value(0));

        // Cross-user isolation
        AuthPair other = registerUser("Rohan Verma");
        mvc.perform(get("/api/transactions/" + expenseId)
                        .header("Authorization", "Bearer " + other.token()))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/api/transactions/" + expenseId)
                        .header("Authorization", "Bearer " + other.token()))
                .andExpect(status().isNotFound());

        // Reports + CSV + PDF export
        MvcResult csvRes = mvc.perform(get("/api/reports/export/csv")
                        .param("year", String.valueOf(today.getYear()))
                        .param("month", String.valueOf(today.getMonthValue()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(csvRes.getResponse().getContentAsString()).contains("Monthly Salary", "Updated Team Dinner");

        MvcResult pdfRes = mvc.perform(get("/api/reports/export/pdf")
                        .param("year", String.valueOf(today.getYear()))
                        .param("month", String.valueOf(today.getMonthValue()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();
        assertThat(pdfRes.getResponse().getContentAsByteArray().length).isGreaterThan(500);

        // Search & filter
        mvc.perform(get("/api/transactions")
                        .param("q", "Updated Team")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
    }
}
