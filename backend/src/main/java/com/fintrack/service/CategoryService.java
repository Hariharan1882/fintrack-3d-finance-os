package com.fintrack.service;

import com.fintrack.dto.FinanceDtos.CategoryRequest;
import com.fintrack.dto.FinanceDtos.CategoryResponse;
import com.fintrack.entity.Category;
import com.fintrack.entity.TransactionType;
import com.fintrack.entity.User;
import com.fintrack.exception.ApiException;
import com.fintrack.repository.BudgetRepository;
import com.fintrack.repository.CategoryRepository;
import com.fintrack.repository.RecurringTransactionRepository;
import com.fintrack.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final RecurringTransactionRepository recurringRepository;

    public CategoryService(CategoryRepository categoryRepository,
                           TransactionRepository transactionRepository,
                           BudgetRepository budgetRepository,
                           RecurringTransactionRepository recurringRepository) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.recurringRepository = recurringRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> list(UUID userId, TransactionType type) {
        List<Category> cats = type == null
                ? categoryRepository.findByUserIdOrderByTypeAscNameAsc(userId)
                : categoryRepository.findByUserIdAndTypeOrderByNameAsc(userId, type);
        return cats.stream().map(this::toResponse).toList();
    }

    @Transactional
    public CategoryResponse create(User user, CategoryRequest req) {
        String name = req.name().trim();
        if (categoryRepository.existsByUserIdAndNameIgnoreCaseAndType(user.getId(), name, req.type())) {
            throw ApiException.conflict("Category '" + name + "' already exists for " + req.type() + ".");
        }
        Category c = new Category();
        c.setUser(user);
        c.setName(name);
        c.setType(req.type());
        c.setIcon(req.icon() != null && !req.icon().isBlank() ? req.icon().trim() : "tag");
        c.setColor(req.color() != null && !req.color().isBlank() ? req.color().toUpperCase() : "#10B981");
        c.setDefaultCategory(false);
        return toResponse(categoryRepository.save(c));
    }

    @Transactional
    public CategoryResponse update(UUID userId, UUID id, CategoryRequest req) {
        Category c = categoryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Category not found."));
        String name = req.name().trim();
        if (categoryRepository.existsByUserIdAndNameIgnoreCaseAndTypeAndIdNot(userId, name, req.type(), id)) {
            throw ApiException.conflict("Another category named '" + name + "' already exists for " + req.type() + ".");
        }
        if (c.getType() != req.type() && (transactionRepository.existsByCategoryId(id) || recurringRepository.existsByCategoryId(id) || budgetRepository.existsByCategoryId(id))) {
            throw ApiException.conflict("Cannot change category type while it is used by existing records.");
        }
        c.setName(name);
        c.setType(req.type());
        if (req.icon() != null && !req.icon().isBlank()) c.setIcon(req.icon().trim());
        if (req.color() != null && !req.color().isBlank()) c.setColor(req.color().toUpperCase());
        return toResponse(categoryRepository.save(c));
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        Category c = categoryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Category not found."));
        if (transactionRepository.existsByCategoryId(id)) {
            throw ApiException.conflict("Cannot delete this category because it has transactions. Reassign or delete those transactions first.");
        }
        if (recurringRepository.existsByCategoryId(id)) {
            throw ApiException.conflict("Cannot delete this category because a recurring transaction uses it.");
        }
        if (budgetRepository.existsByCategoryId(id)) {
            throw ApiException.conflict("Cannot delete this category because a budget references it.");
        }
        categoryRepository.delete(c);
    }

    public Category requireOwnedCategory(UUID userId, UUID categoryId) {
        return categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> ApiException.notFound("Selected category was not found."));
    }

    public CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getType(), c.getIcon(), c.getColor(), c.isDefaultCategory());
    }
}
