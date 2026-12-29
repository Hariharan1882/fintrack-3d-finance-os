package com.fintrack.controller;

import com.fintrack.dto.FinanceDtos.RecurringRequest;
import com.fintrack.dto.FinanceDtos.RecurringResponse;
import com.fintrack.dto.FinanceDtos.RunRecurringResponse;
import com.fintrack.security.CurrentUser;
import com.fintrack.service.RecurringTransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/recurring")
@Tag(name = "Recurring Transactions")
public class RecurringController {

    private final RecurringTransactionService recurringService;
    private final CurrentUser currentUser;

    public RecurringController(RecurringTransactionService recurringService, CurrentUser currentUser) {
        this.recurringService = recurringService;
        this.currentUser = currentUser;
    }

    @GetMapping
    @Operation(summary = "List recurring transaction schedules")
    public List<RecurringResponse> list() {
        return recurringService.list(currentUser.id());
    }

    @PostMapping
    @Operation(summary = "Create a recurring transaction schedule")
    public ResponseEntity<RecurringResponse> create(@Valid @RequestBody RecurringRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(recurringService.create(currentUser.entity(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a recurring schedule")
    public RecurringResponse update(@PathVariable UUID id, @Valid @RequestBody RecurringRequest request) {
        return recurringService.update(currentUser.id(), id, request);
    }

    @PatchMapping("/{id}/toggle")
    @Operation(summary = "Pause or resume a recurring schedule")
    public RecurringResponse toggle(@PathVariable UUID id) {
        return recurringService.toggleActive(currentUser.id(), id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a recurring schedule")
    public void delete(@PathVariable UUID id) {
        recurringService.delete(currentUser.id(), id);
    }

    @PostMapping("/run-due")
    @Operation(summary = "Generate any due recurring transactions safely without duplicates")
    public RunRecurringResponse runDue(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate upToDate) {
        return recurringService.runDueForUser(currentUser.id(), upToDate);
    }
}
