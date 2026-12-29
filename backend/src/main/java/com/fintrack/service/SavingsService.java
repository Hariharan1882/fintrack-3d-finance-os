package com.fintrack.service;

import com.fintrack.dto.FinanceDtos.ContributionRequest;
import com.fintrack.dto.FinanceDtos.ContributionResponse;
import com.fintrack.dto.FinanceDtos.SavingsGoalRequest;
import com.fintrack.dto.FinanceDtos.SavingsGoalResponse;
import com.fintrack.entity.SavingsContribution;
import com.fintrack.entity.SavingsGoal;
import com.fintrack.entity.User;
import com.fintrack.exception.ApiException;
import com.fintrack.repository.SavingsContributionRepository;
import com.fintrack.repository.SavingsGoalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Service
public class SavingsService {

    private final SavingsGoalRepository goalRepository;
    private final SavingsContributionRepository contributionRepository;

    public SavingsService(SavingsGoalRepository goalRepository,
                          SavingsContributionRepository contributionRepository) {
        this.goalRepository = goalRepository;
        this.contributionRepository = contributionRepository;
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> listGoals(UUID userId) {
        return goalRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(g -> toResponse(userId, g))
                .toList();
    }

    @Transactional(readOnly = true)
    public SavingsGoalResponse getGoal(UUID userId, UUID id) {
        SavingsGoal g = goalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Savings goal not found."));
        return toResponse(userId, g);
    }

    @Transactional
    public SavingsGoalResponse createGoal(User user, SavingsGoalRequest req) {
        SavingsGoal g = new SavingsGoal();
        g.setUser(user);
        g.setTitle(req.title().trim());
        g.setDescription(req.description() != null ? req.description().trim() : null);
        g.setTargetAmount(req.targetAmount());
        g.setCurrentAmount(BigDecimal.ZERO);
        g.setDeadline(req.deadline());
        g.setIcon(req.icon() != null && !req.icon().isBlank() ? req.icon().trim() : "target");
        g.setColor(req.color() != null && !req.color().isBlank() ? req.color().toUpperCase() : "#10B981");
        g.setAllowOverContribution(req.allowOverContribution());
        return toResponse(user.getId(), goalRepository.save(g));
    }

    @Transactional
    public SavingsGoalResponse updateGoal(UUID userId, UUID id, SavingsGoalRequest req) {
        SavingsGoal g = goalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Savings goal not found."));
        g.setTitle(req.title().trim());
        g.setDescription(req.description() != null ? req.description().trim() : null);
        g.setTargetAmount(req.targetAmount());
        g.setDeadline(req.deadline());
        if (req.icon() != null && !req.icon().isBlank()) g.setIcon(req.icon().trim());
        if (req.color() != null && !req.color().isBlank()) g.setColor(req.color().toUpperCase());
        g.setAllowOverContribution(req.allowOverContribution());
        return toResponse(userId, goalRepository.save(g));
    }

    @Transactional
    public void deleteGoal(UUID userId, UUID id) {
        SavingsGoal g = goalRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Savings goal not found."));
        goalRepository.delete(g);
    }

    @Transactional
    public SavingsGoalResponse addContribution(User user, UUID goalId, ContributionRequest req) {
        SavingsGoal goal = goalRepository.findByIdAndUserId(goalId, user.getId())
                .orElseThrow(() -> ApiException.notFound("Savings goal not found."));

        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getCurrentAmount());
        if (!goal.isAllowOverContribution() && req.amount().compareTo(remaining) > 0) {
            BigDecimal safeRemaining = remaining.max(BigDecimal.ZERO);
            throw ApiException.badRequest("Contribution exceeds the remaining goal amount of " + safeRemaining.toPlainString() + ". Enable over-contribution to add more.");
        }

        SavingsContribution c = new SavingsContribution();
        c.setGoal(goal);
        c.setUser(user);
        c.setAmount(req.amount());
        c.setContributionDate(req.contributionDate());
        c.setNote(req.note() != null ? req.note().trim() : null);
        contributionRepository.save(c);

        goal.setCurrentAmount(goal.getCurrentAmount().add(req.amount()));
        goalRepository.save(goal);

        return toResponse(user.getId(), goal);
    }

    @Transactional
    public SavingsGoalResponse deleteContribution(UUID userId, UUID contributionId) {
        SavingsContribution c = contributionRepository.findByIdAndUserId(contributionId, userId)
                .orElseThrow(() -> ApiException.notFound("Contribution not found."));
        SavingsGoal goal = c.getGoal();
        BigDecimal updated = goal.getCurrentAmount().subtract(c.getAmount()).max(BigDecimal.ZERO);
        goal.setCurrentAmount(updated);
        contributionRepository.delete(c);
        goalRepository.save(goal);
        return toResponse(userId, goal);
    }

    public SavingsGoalResponse toResponse(UUID userId, SavingsGoal g) {
        BigDecimal remaining = g.getTargetAmount().subtract(g.getCurrentAmount()).max(BigDecimal.ZERO);
        double pct = g.getTargetAmount().compareTo(BigDecimal.ZERO) > 0
                ? g.getCurrentAmount().multiply(BigDecimal.valueOf(100)).divide(g.getTargetAmount(), 1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
        List<ContributionResponse> contribs = contributionRepository
                .findByGoalIdAndUserIdOrderByContributionDateDescCreatedAtDesc(g.getId(), userId)
                .stream()
                .map(c -> new ContributionResponse(c.getId(), g.getId(), c.getAmount(), c.getContributionDate(), c.getNote(), c.getCreatedAt()))
                .toList();

        return new SavingsGoalResponse(
                g.getId(),
                g.getTitle(),
                g.getDescription(),
                g.getTargetAmount(),
                g.getCurrentAmount(),
                remaining,
                pct,
                g.getDeadline(),
                g.getIcon(),
                g.getColor(),
                g.isAllowOverContribution(),
                g.getCurrentAmount().compareTo(g.getTargetAmount()) >= 0,
                contribs,
                g.getCreatedAt()
        );
    }
}
