package com.fintrack.controller;

import com.fintrack.dto.FinanceDtos.BudgetRequest;
import com.fintrack.dto.FinanceDtos.BudgetResponse;
import com.fintrack.security.CurrentUser;
import com.fintrack.service.BudgetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/budgets")
@Tag(name = "Budgets")
public class BudgetController {

    private final BudgetService budgetService;
    private final CurrentUser currentUser;

    public BudgetController(BudgetService budgetService, CurrentUser currentUser) {
        this.budgetService = budgetService;
        this.currentUser = currentUser;
    }

    @GetMapping
    @Operation(summary = "List monthly budgets with live usage")
    public List<BudgetResponse> list(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {
        LocalDate now = LocalDate.now();
        int m = (month != null && month >= 1 && month <= 12) ? month : now.getMonthValue();
        int y = (year != null && year >= 2000 && year <= 2100) ? year : now.getYear();
        return budgetService.listForPeriod(currentUser.id(), m, y);
    }

    @PostMapping
    @Operation(summary = "Create a monthly category budget")
    public ResponseEntity<BudgetResponse> create(@Valid @RequestBody BudgetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(budgetService.create(currentUser.entity(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a monthly budget")
    public BudgetResponse update(@PathVariable UUID id, @Valid @RequestBody BudgetRequest request) {
        return budgetService.update(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a budget")
    public void delete(@PathVariable UUID id) {
        budgetService.delete(currentUser.id(), id);
    }
}
