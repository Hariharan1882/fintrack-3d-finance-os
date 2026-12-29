package com.fintrack.service;

import com.fintrack.dto.FinanceDtos.BudgetRequest;
import com.fintrack.dto.FinanceDtos.BudgetResponse;
import com.fintrack.entity.Budget;
import com.fintrack.entity.Category;
import com.fintrack.entity.TransactionType;
import com.fintrack.entity.User;
import com.fintrack.exception.ApiException;
import com.fintrack.repository.BudgetRepository;
import com.fintrack.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryService categoryService;

    public BudgetService(BudgetRepository budgetRepository,
                         TransactionRepository transactionRepository,
                         CategoryService categoryService) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.categoryService = categoryService;
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> listForPeriod(UUID userId, int month, int year) {
        return budgetRepository.findByUserIdAndBudgetMonthAndBudgetYearOrderByCategoryNameAsc(userId, month, year)
                .stream()
                .map(b -> toResponse(userId, b))
                .toList();
    }

    @Transactional
    public BudgetResponse create(User user, BudgetRequest req) {
        Category category = categoryService.requireOwnedCategory(user.getId(), req.categoryId());
        if (category.getType() != TransactionType.EXPENSE) {
            throw ApiException.badRequest("Budgets can only be created for expense categories.");
        }
        if (budgetRepository.existsByUserIdAndCategoryIdAndBudgetMonthAndBudgetYear(
                user.getId(), req.categoryId(), req.month(), req.year())) {
            throw ApiException.conflict("A budget for " + category.getName() + " already exists for " + req.month() + "/" + req.year() + ".");
        }

        Budget b = new Budget();
        b.setUser(user);
        b.setCategory(category);
        b.setBudgetMonth(req.month());
        b.setBudgetYear(req.year());
        b.setLimitAmount(req.limitAmount());
        return toResponse(user.getId(), budgetRepository.save(b));
    }

    @Transactional
    public BudgetResponse update(UUID userId, UUID id, BudgetRequest req) {
        Budget b = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Budget not found."));
        Category category = categoryService.requireOwnedCategory(userId, req.categoryId());
        if (category.getType() != TransactionType.EXPENSE) {
            throw ApiException.badRequest("Budgets can only be created for expense categories.");
        }
        if (budgetRepository.existsByUserIdAndCategoryIdAndBudgetMonthAndBudgetYearAndIdNot(
                userId, req.categoryId(), req.month(), req.year(), id)) {
            throw ApiException.conflict("Another budget already exists for that category and month.");
        }
        b.setCategory(category);
        b.setBudgetMonth(req.month());
        b.setBudgetYear(req.year());
        b.setLimitAmount(req.limitAmount());
        return toResponse(userId, budgetRepository.save(b));
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        Budget b = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Budget not found."));
        budgetRepository.delete(b);
    }

    public BudgetResponse toResponse(UUID userId, Budget b) {
        YearMonth ym = YearMonth.of(b.getBudgetYear(), b.getBudgetMonth());
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();
        BigDecimal spent = transactionRepository.sumExpenseByCategoryBetween(userId, b.getCategory().getId(), start, end);
        if (spent == null) spent = BigDecimal.ZERO;
        BigDecimal remaining = b.getLimitAmount().subtract(spent);
        double pct = b.getLimitAmount().compareTo(BigDecimal.ZERO) > 0
                ? spent.multiply(BigDecimal.valueOf(100)).divide(b.getLimitAmount(), 1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
        String status = pct > 100.0 ? "EXCEEDED" : (pct >= 80.0 ? "WARNING" : "ON_TRACK");
        return new BudgetResponse(
                b.getId(),
                b.getCategory().getId(),
                b.getCategory().getName(),
                b.getCategory().getColor(),
                b.getCategory().getIcon(),
                b.getBudgetMonth(),
                b.getBudgetYear(),
                b.getLimitAmount(),
                spent,
                remaining,
                pct,
                status
        );
    }
}
