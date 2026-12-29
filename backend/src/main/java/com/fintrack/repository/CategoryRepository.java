package com.fintrack.repository;

import com.fintrack.entity.Category;
import com.fintrack.entity.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository extends JpaRepository<Category, UUID> {
    List<Category> findByUserIdOrderByTypeAscNameAsc(UUID userId);
    List<Category> findByUserIdAndTypeOrderByNameAsc(UUID userId, TransactionType type);
    Optional<Category> findByIdAndUserId(UUID id, UUID userId);
    Optional<Category> findByUserIdAndNameIgnoreCaseAndType(UUID userId, String name, TransactionType type);
    boolean existsByUserIdAndNameIgnoreCaseAndType(UUID userId, String name, TransactionType type);
    boolean existsByUserIdAndNameIgnoreCaseAndTypeAndIdNot(UUID userId, String name, TransactionType type, UUID id);
}
