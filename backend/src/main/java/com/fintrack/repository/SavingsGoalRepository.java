package com.fintrack.repository;

import com.fintrack.entity.SavingsGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SavingsGoalRepository extends JpaRepository<SavingsGoal, UUID> {
    List<SavingsGoal> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<SavingsGoal> findByIdAndUserId(UUID id, UUID userId);

    @Query("SELECT COALESCE(SUM(g.currentAmount), 0) FROM SavingsGoal g WHERE g.user.id = :userId")
    BigDecimal sumCurrentAmountByUserId(@Param("userId") UUID userId);

    @Query("SELECT COALESCE(SUM(g.targetAmount), 0) FROM SavingsGoal g WHERE g.user.id = :userId")
    BigDecimal sumTargetAmountByUserId(@Param("userId") UUID userId);
}
