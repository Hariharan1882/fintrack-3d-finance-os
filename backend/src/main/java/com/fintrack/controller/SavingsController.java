package com.fintrack.controller;

import com.fintrack.dto.FinanceDtos.ContributionRequest;
import com.fintrack.dto.FinanceDtos.SavingsGoalRequest;
import com.fintrack.dto.FinanceDtos.SavingsGoalResponse;
import com.fintrack.security.CurrentUser;
import com.fintrack.service.SavingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/savings")
@Tag(name = "Savings Goals")
public class SavingsController {

    private final SavingsService savingsService;
    private final CurrentUser currentUser;

    public SavingsController(SavingsService savingsService, CurrentUser currentUser) {
        this.savingsService = savingsService;
        this.currentUser = currentUser;
    }

    @GetMapping
    @Operation(summary = "List savings goals with contributions")
    public List<SavingsGoalResponse> list() {
        return savingsService.listGoals(currentUser.id());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a savings goal")
    public SavingsGoalResponse get(@PathVariable UUID id) {
        return savingsService.getGoal(currentUser.id(), id);
    }

    @PostMapping
    @Operation(summary = "Create a savings goal")
    public ResponseEntity<SavingsGoalResponse> create(@Valid @RequestBody SavingsGoalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(savingsService.createGoal(currentUser.entity(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a savings goal")
    public SavingsGoalResponse update(@PathVariable UUID id, @Valid @RequestBody SavingsGoalRequest request) {
        return savingsService.updateGoal(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a savings goal")
    public void delete(@PathVariable UUID id) {
        savingsService.deleteGoal(currentUser.id(), id);
    }

    @PostMapping("/{goalId}/contributions")
    @Operation(summary = "Record a contribution toward a savings goal")
    public ResponseEntity<SavingsGoalResponse> addContribution(@PathVariable UUID goalId,
                                                               @Valid @RequestBody ContributionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(savingsService.addContribution(currentUser.entity(), goalId, request));
    }

    @DeleteMapping("/contributions/{contributionId}")
    @Operation(summary = "Delete a savings contribution")
    public SavingsGoalResponse deleteContribution(@PathVariable UUID contributionId) {
        return savingsService.deleteContribution(currentUser.id(), contributionId);
    }
}
