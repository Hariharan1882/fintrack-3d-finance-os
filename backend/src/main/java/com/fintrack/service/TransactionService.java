package com.fintrack.service;

import com.fintrack.dto.FinanceDtos.PageResponse;
import com.fintrack.dto.FinanceDtos.TransactionRequest;
import com.fintrack.dto.FinanceDtos.TransactionResponse;
import com.fintrack.entity.Category;
import com.fintrack.entity.PaymentMethod;
import com.fintrack.entity.Transaction;
import com.fintrack.entity.TransactionType;
import com.fintrack.entity.User;
import com.fintrack.exception.ApiException;
import com.fintrack.repository.TransactionRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class TransactionService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("transactionDate", "amount", "description", "createdAt");

    private final TransactionRepository transactionRepository;
    private final CategoryService categoryService;

    public TransactionService(TransactionRepository transactionRepository, CategoryService categoryService) {
        this.transactionRepository = transactionRepository;
        this.categoryService = categoryService;
    }

    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> search(UUID userId,
                                                    TransactionType type,
                                                    UUID categoryId,
                                                    PaymentMethod paymentMethod,
                                                    LocalDate fromDate,
                                                    LocalDate toDate,
                                                    String query,
                                                    int page,
                                                    int size,
                                                    String sortBy,
                                                    String sortDir) {
        String safeSort = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "transactionDate";
        Sort.Direction dir = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Sort sort = Sort.by(dir, safeSort).and(Sort.by(Sort.Direction.DESC, "createdAt"));
        int safeSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(Math.max(page, 0), safeSize, sort);

        Specification<Transaction> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (paymentMethod != null) {
                predicates.add(cb.equal(root.get("paymentMethod"), paymentMethod));
            }
            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("transactionDate"), fromDate));
            }
            if (toDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("transactionDate"), toDate));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("notes"), "")), pattern),
                        cb.like(cb.lower(root.get("category").get("name")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Transaction> result = transactionRepository.findAll(spec, pageable);
        List<TransactionResponse> items = result.getContent().stream().map(this::toResponse).toList();
        return new PageResponse<>(items, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public TransactionResponse getById(UUID userId, UUID id) {
        Transaction t = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Transaction not found."));
        return toResponse(t);
    }

    @Transactional
    public TransactionResponse create(User user, TransactionRequest req) {
        Category category = categoryService.requireOwnedCategory(user.getId(), req.categoryId());
        if (category.getType() != req.type()) {
            throw ApiException.badRequest("Selected category belongs to " + category.getType() + ", not " + req.type() + ".");
        }

        Transaction t = new Transaction();
        t.setUser(user);
        t.setCategory(category);
        t.setType(req.type());
        t.setAmount(req.amount());
        t.setTransactionDate(req.transactionDate());
        t.setPaymentMethod(req.paymentMethod());
        t.setDescription(req.description().trim());
        t.setNotes(req.notes() != null ? req.notes().trim() : null);

        return toResponse(transactionRepository.save(t));
    }

    @Transactional
    public TransactionResponse update(UUID userId, UUID id, TransactionRequest req) {
        Transaction t = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Transaction not found."));
        Category category = categoryService.requireOwnedCategory(userId, req.categoryId());
        if (category.getType() != req.type()) {
            throw ApiException.badRequest("Selected category belongs to " + category.getType() + ", not " + req.type() + ".");
        }

        t.setCategory(category);
        t.setType(req.type());
        t.setAmount(req.amount());
        t.setTransactionDate(req.transactionDate());
        t.setPaymentMethod(req.paymentMethod());
        t.setDescription(req.description().trim());
        t.setNotes(req.notes() != null ? req.notes().trim() : null);

        return toResponse(transactionRepository.save(t));
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        Transaction t = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Transaction not found."));
        transactionRepository.delete(t);
    }

    public TransactionResponse toResponse(Transaction t) {
        return new TransactionResponse(
                t.getId(),
                t.getCategory().getId(),
                t.getCategory().getName(),
                t.getCategory().getColor(),
                t.getCategory().getIcon(),
                t.getRecurringTransaction() != null ? t.getRecurringTransaction().getId() : null,
                t.getType(),
                t.getAmount(),
                t.getTransactionDate(),
                t.getPaymentMethod(),
                t.getDescription(),
                t.getNotes(),
                t.getCreatedAt()
        );
    }
}
