package com.fintrack.repository;

import com.fintrack.entity.Transaction;
import com.fintrack.entity.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TransactionRepository extends JpaRepository<Transaction, UUID>, JpaSpecificationExecutor<Transaction> {

    Optional<Transaction> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByCategoryId(UUID categoryId);

    boolean existsByUserId(UUID userId);

    boolean existsByRecurringTransactionIdAndRecurringOccurrenceDate(UUID recurringId, LocalDate occurrenceDate);

    List<Transaction> findTop8ByUserIdOrderByTransactionDateDescCreatedAtDesc(UUID userId);

    List<Transaction> findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
            UUID userId, LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.user.id = :userId AND t.type = :type")
    BigDecimal sumByUserIdAndType(@Param("userId") UUID userId, @Param("type") TransactionType type);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = :type AND t.transactionDate BETWEEN :start AND :end")
    BigDecimal sumByUserIdAndTypeBetween(@Param("userId") UUID userId,
                                         @Param("type") TransactionType type,
                                         @Param("start") LocalDate start,
                                         @Param("end") LocalDate end);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.category.id = :categoryId AND t.type = 'EXPENSE' " +
           "AND t.transactionDate BETWEEN :start AND :end")
    BigDecimal sumExpenseByCategoryBetween(@Param("userId") UUID userId,
                                           @Param("categoryId") UUID categoryId,
                                           @Param("start") LocalDate start,
                                           @Param("end") LocalDate end);

    @Query("SELECT t.category.id, t.category.name, t.category.color, t.category.icon, SUM(t.amount), COUNT(t.id) " +
           "FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = :type AND t.transactionDate BETWEEN :start AND :end " +
           "GROUP BY t.category.id, t.category.name, t.category.color, t.category.icon " +
           "ORDER BY SUM(t.amount) DESC")
    List<Object[]> sumByCategoryBetween(@Param("userId") UUID userId,
                                        @Param("type") TransactionType type,
                                        @Param("start") LocalDate start,
                                        @Param("end") LocalDate end);
}
