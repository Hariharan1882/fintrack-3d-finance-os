package com.fintrack.dto;

import com.fintrack.entity.PaymentMethod;
import com.fintrack.entity.RecurrenceFrequency;
import com.fintrack.entity.TransactionType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public final class FinanceDtos {
    private FinanceDtos() {}

    // Categories
    public record CategoryRequest(
            @NotBlank(message = "Category name is required")
            @Size(min = 1, max = 80)
            String name,

            @NotNull(message = "Category type is required")
            TransactionType type,

            @Size(max = 40)
            String icon,

            @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Color must be a hex value like #10B981")
            String color
    ) {}

    public record CategoryResponse(
            UUID id,
            String name,
            TransactionType type,
            String icon,
            String color,
            boolean defaultCategory
    ) {}

    // Transactions
    public record TransactionRequest(
            @NotNull(message = "Category is required")
            UUID categoryId,

            @NotNull(message = "Transaction type is required")
            TransactionType type,

            @NotNull(message = "Amount is required")
            @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
            @Digits(integer = 12, fraction = 2, message = "Amount supports up to 2 decimal places")
            BigDecimal amount,

            @NotNull(message = "Date is required")
            LocalDate transactionDate,

            @NotNull(message = "Payment method is required")
            PaymentMethod paymentMethod,

            @NotBlank(message = "Description is required")
            @Size(min = 1, max = 200)
            String description,

            @Size(max = 2000)
            String notes
    ) {}

    public record TransactionResponse(
            UUID id,
            UUID categoryId,
            String categoryName,
            String categoryColor,
            String categoryIcon,
            UUID recurringId,
            TransactionType type,
            BigDecimal amount,
            LocalDate transactionDate,
            PaymentMethod paymentMethod,
            String description,
            String notes,
            Instant createdAt
    ) {}

    public record PageResponse<T>(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}

    // Budgets
    public record BudgetRequest(
            @NotNull(message = "Category is required")
            UUID categoryId,

            @Min(value = 1, message = "Month must be 1 to 12")
            @Max(value = 12, message = "Month must be 1 to 12")
            int month,

            @Min(value = 2000, message = "Year must be between 2000 and 2100")
            @Max(value = 2100, message = "Year must be between 2000 and 2100")
            int year,

            @NotNull(message = "Limit amount is required")
            @DecimalMin(value = "0.01", message = "Budget limit must be greater than zero")
            @Digits(integer = 12, fraction = 2)
            BigDecimal limitAmount
    ) {}

    public record BudgetResponse(
            UUID id,
            UUID categoryId,
            String categoryName,
            String categoryColor,
            String categoryIcon,
            int month,
            int year,
            BigDecimal limitAmount,
            BigDecimal spentAmount,
            BigDecimal remainingAmount,
            double usagePercentage,
            String status
    ) {}

    // Savings Goals & Contributions
    public record SavingsGoalRequest(
            @NotBlank(message = "Goal title is required")
            @Size(min = 2, max = 120)
            String title,

            @Size(max = 1000)
            String description,

            @NotNull(message = "Target amount is required")
            @DecimalMin(value = "0.01", message = "Target amount must be greater than zero")
            @Digits(integer = 12, fraction = 2)
            BigDecimal targetAmount,

            LocalDate deadline,

            @Size(max = 40)
            String icon,

            @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Color must be a hex value like #10B981")
            String color,

            boolean allowOverContribution
    ) {}

    public record ContributionRequest(
            @NotNull(message = "Amount is required")
            @DecimalMin(value = "0.01", message = "Contribution must be greater than zero")
            @Digits(integer = 12, fraction = 2)
            BigDecimal amount,

            @NotNull(message = "Date is required")
            LocalDate contributionDate,

            @Size(max = 240)
            String note
    ) {}

    public record ContributionResponse(
            UUID id,
            UUID goalId,
            BigDecimal amount,
            LocalDate contributionDate,
            String note,
            Instant createdAt
    ) {}

    public record SavingsGoalResponse(
            UUID id,
            String title,
            String description,
            BigDecimal targetAmount,
            BigDecimal currentAmount,
            BigDecimal remainingAmount,
            double progressPercentage,
            LocalDate deadline,
            String icon,
            String color,
            boolean allowOverContribution,
            boolean completed,
            List<ContributionResponse> recentContributions,
            Instant createdAt
    ) {}

    // Recurring Transactions
    public record RecurringRequest(
            @NotNull(message = "Category is required")
            UUID categoryId,

            @NotBlank(message = "Title is required")
            @Size(min = 1, max = 150)
            String title,

            @NotNull(message = "Type is required")
            TransactionType type,

            @NotNull(message = "Amount is required")
            @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
            @Digits(integer = 12, fraction = 2)
            BigDecimal amount,

            @NotNull(message = "Payment method is required")
            PaymentMethod paymentMethod,

            @NotNull(message = "Frequency is required")
            RecurrenceFrequency frequency,

            @NotNull(message = "Start date is required")
            LocalDate startDate,

            LocalDate endDate,

            @Size(max = 2000)
            String notes,

            boolean active
    ) {}

    public record RecurringResponse(
            UUID id,
            UUID categoryId,
            String categoryName,
            String categoryColor,
            String categoryIcon,
            String title,
            TransactionType type,
            BigDecimal amount,
            PaymentMethod paymentMethod,
            RecurrenceFrequency frequency,
            LocalDate startDate,
            LocalDate nextRunDate,
            LocalDate endDate,
            LocalDate lastGeneratedDate,
            String notes,
            boolean active
    ) {}

    public record RunRecurringResponse(
            int generatedCount,
            int skippedDuplicates
    ) {}

    // Dashboard & Reports
    public record CategorySummary(
            UUID categoryId,
            String categoryName,
            String color,
            String icon,
            BigDecimal totalAmount,
            long transactionCount,
            double percentage
    ) {}

    public record MonthlyTrendPoint(
            String label,
            int year,
            int month,
            BigDecimal income,
            BigDecimal expense,
            BigDecimal netSavings
    ) {}

    public record DashboardResponse(
            int month,
            int year,
            BigDecimal totalIncome,
            BigDecimal totalExpenses,
            BigDecimal availableBalance,
            BigDecimal monthlyIncome,
            BigDecimal monthlyExpenses,
            BigDecimal monthlySavings,
            double savingsRate,
            BigDecimal totalBudgetLimit,
            BigDecimal totalBudgetSpent,
            double budgetUsagePercentage,
            BigDecimal totalSavedInGoals,
            BigDecimal totalGoalTarget,
            List<BudgetResponse> budgets,
            List<SavingsGoalResponse> savingsGoals,
            List<TransactionResponse> recentTransactions,
            List<CategorySummary> expenseByCategory,
            List<MonthlyTrendPoint> monthlyTrend
    ) {}

    public record ReportResponse(
            String periodType,
            int year,
            Integer month,
            BigDecimal totalIncome,
            BigDecimal totalExpenses,
            BigDecimal netSavings,
            double savingsRate,
            int transactionCount,
            List<CategorySummary> expenseBreakdown,
            List<CategorySummary> incomeBreakdown,
            List<MonthlyTrendPoint> timeline,
            List<TransactionResponse> transactions
    ) {}
}
