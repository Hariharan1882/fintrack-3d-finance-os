package com.fintrack.service;

import com.fintrack.dto.FinanceDtos.RecurringRequest;
import com.fintrack.dto.FinanceDtos.RecurringResponse;
import com.fintrack.dto.FinanceDtos.RunRecurringResponse;
import com.fintrack.entity.*;
import com.fintrack.exception.ApiException;
import com.fintrack.repository.RecurringTransactionRepository;
import com.fintrack.repository.TransactionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class RecurringTransactionService {

    private static final Logger log = LoggerFactory.getLogger(RecurringTransactionService.class);

    private final RecurringTransactionRepository recurringRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryService categoryService;
    private final boolean schedulingEnabled;

    public RecurringTransactionService(RecurringTransactionRepository recurringRepository,
                                       TransactionRepository transactionRepository,
                                       CategoryService categoryService,
                                       @Value("${app.recurring.enabled:true}") boolean schedulingEnabled) {
        this.recurringRepository = recurringRepository;
        this.transactionRepository = transactionRepository;
        this.categoryService = categoryService;
        this.schedulingEnabled = schedulingEnabled;
    }

    @Transactional(readOnly = true)
    public List<RecurringResponse> list(UUID userId) {
        return recurringRepository.findByUserIdOrderByActiveDescNextRunDateAsc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public RecurringResponse create(User user, RecurringRequest req) {
        Category category = categoryService.requireOwnedCategory(user.getId(), req.categoryId());
        if (category.getType() != req.type()) {
            throw ApiException.badRequest("Selected category belongs to " + category.getType() + ", not " + req.type() + ".");
        }
        if (req.endDate() != null && req.endDate().isBefore(req.startDate())) {
            throw ApiException.badRequest("End date cannot be before start date.");
        }

        RecurringTransaction r = new RecurringTransaction();
        r.setUser(user);
        r.setCategory(category);
        r.setTitle(req.title().trim());
        r.setType(req.type());
        r.setAmount(req.amount());
        r.setPaymentMethod(req.paymentMethod());
        r.setFrequency(req.frequency());
        r.setStartDate(req.startDate());
        r.setNextRunDate(req.startDate());
        r.setEndDate(req.endDate());
        r.setNotes(req.notes() != null ? req.notes().trim() : null);
        r.setActive(req.active());

        return toResponse(recurringRepository.save(r));
    }

    @Transactional
    public RecurringResponse update(UUID userId, UUID id, RecurringRequest req) {
        RecurringTransaction r = recurringRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Recurring transaction not found."));
        Category category = categoryService.requireOwnedCategory(userId, req.categoryId());
        if (category.getType() != req.type()) {
            throw ApiException.badRequest("Selected category belongs to " + category.getType() + ", not " + req.type() + ".");
        }
        if (req.endDate() != null && req.endDate().isBefore(req.startDate())) {
            throw ApiException.badRequest("End date cannot be before start date.");
        }

        boolean startChanged = !r.getStartDate().equals(req.startDate());
        r.setCategory(category);
        r.setTitle(req.title().trim());
        r.setType(req.type());
        r.setAmount(req.amount());
        r.setPaymentMethod(req.paymentMethod());
        r.setFrequency(req.frequency());
        r.setStartDate(req.startDate());
        if (startChanged && r.getLastGeneratedDate() == null) {
            r.setNextRunDate(req.startDate());
        }
        r.setEndDate(req.endDate());
        r.setNotes(req.notes() != null ? req.notes().trim() : null);
        r.setActive(req.active());

        return toResponse(recurringRepository.save(r));
    }

    @Transactional
    public RecurringResponse toggleActive(UUID userId, UUID id) {
        RecurringTransaction r = recurringRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Recurring transaction not found."));
        r.setActive(!r.isActive());
        return toResponse(recurringRepository.save(r));
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        RecurringTransaction r = recurringRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Recurring transaction not found."));
        recurringRepository.delete(r);
    }

    @Scheduled(cron = "${app.recurring.cron:0 15 * * * *}")
    @Transactional
    public void scheduledRun() {
        if (!schedulingEnabled) return;
        RunRecurringResponse res = processDue(null, LocalDate.now());
        if (res.generatedCount() > 0) {
            log.info("Scheduled recurring processor generated {} transaction(s), skipped {} duplicate(s).",
                    res.generatedCount(), res.skippedDuplicates());
        }
    }

    @Transactional
    public RunRecurringResponse runDueForUser(UUID userId, LocalDate upToDate) {
        LocalDate cutoff = upToDate != null ? upToDate : LocalDate.now();
        return processDue(userId, cutoff);
    }

    private RunRecurringResponse processDue(UUID userId, LocalDate cutoff) {
        List<RecurringTransaction> due = userId == null
                ? recurringRepository.findByActiveTrueAndNextRunDateLessThanEqual(cutoff)
                : recurringRepository.findByUserIdAndActiveTrueAndNextRunDateLessThanEqual(userId, cutoff);

        int generated = 0;
        int skipped = 0;
        int safetyMaxPerSchedule = 24;

        for (RecurringTransaction r : due) {
            int iterations = 0;
            while (r.isActive() && !r.getNextRunDate().isAfter(cutoff) && iterations < safetyMaxPerSchedule) {
                iterations++;
                LocalDate occurrence = r.getNextRunDate();
                if (r.getEndDate() != null && occurrence.isAfter(r.getEndDate())) {
                    r.setActive(false);
                    break;
                }

                if (transactionRepository.existsByRecurringTransactionIdAndRecurringOccurrenceDate(r.getId(), occurrence)) {
                    skipped++;
                } else {
                    try {
                        Transaction t = new Transaction();
                        t.setUser(r.getUser());
                        t.setCategory(r.getCategory());
                        t.setRecurringTransaction(r);
                        t.setRecurringOccurrenceDate(occurrence);
                        t.setType(r.getType());
                        t.setAmount(r.getAmount());
                        t.setTransactionDate(occurrence);
                        t.setPaymentMethod(r.getPaymentMethod());
                        t.setDescription(r.getTitle());
                        t.setNotes(r.getNotes() != null ? r.getNotes() : "Generated from recurring schedule");
                        transactionRepository.saveAndFlush(t);
                        generated++;
                    } catch (DataIntegrityViolationException dup) {
                        skipped++;
                    }
                }

                r.setLastGeneratedDate(occurrence);
                LocalDate next = advance(occurrence, r.getFrequency());
                r.setNextRunDate(next);
                if (r.getEndDate() != null && next.isAfter(r.getEndDate())) {
                    r.setActive(false);
                }
            }
            recurringRepository.save(r);
        }

        return new RunRecurringResponse(generated, skipped);
    }

    private LocalDate advance(LocalDate date, RecurrenceFrequency frequency) {
        return switch (frequency) {
            case DAILY -> date.plusDays(1);
            case WEEKLY -> date.plusWeeks(1);
            case MONTHLY -> date.plusMonths(1);
            case YEARLY -> date.plusYears(1);
        };
    }

    public RecurringResponse toResponse(RecurringTransaction r) {
        return new RecurringResponse(
                r.getId(),
                r.getCategory().getId(),
                r.getCategory().getName(),
                r.getCategory().getColor(),
                r.getCategory().getIcon(),
                r.getTitle(),
                r.getType(),
                r.getAmount(),
                r.getPaymentMethod(),
                r.getFrequency(),
                r.getStartDate(),
                r.getNextRunDate(),
                r.getEndDate(),
                r.getLastGeneratedDate(),
                r.getNotes(),
                r.isActive()
        );
    }
}
