package com.fintrack.repository;

import com.fintrack.entity.SavingsContribution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SavingsContributionRepository extends JpaRepository<SavingsContribution, UUID> {
    List<SavingsContribution> findByGoalIdAndUserIdOrderByContributionDateDescCreatedAtDesc(UUID goalId, UUID userId);
    Optional<SavingsContribution> findByIdAndUserId(UUID id, UUID userId);
}
