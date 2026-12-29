package com.fintrack.repository;

import com.fintrack.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    List<Budget> findByUserIdAndBudgetMonthAndBudgetYearOrderByCategoryNameAsc(UUID userId, int month, int year);
    Optional<Budget> findByIdAndUserId(UUID id, UUID userId);
    boolean existsByUserIdAndCategoryIdAndBudgetMonthAndBudgetYear(UUID userId, UUID categoryId, int month, int year);
    boolean existsByUserIdAndCategoryIdAndBudgetMonthAndBudgetYearAndIdNot(UUID userId, UUID categoryId, int month, int year, UUID id);
    boolean existsByCategoryId(UUID categoryId);
}
