package com.fintrack.service;

import com.fintrack.entity.Category;
import com.fintrack.entity.TransactionType;
import com.fintrack.entity.User;
import com.fintrack.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DefaultCategorySeeder {

    private record Seed(String name, TransactionType type, String icon, String color) {}

    private static final List<Seed> DEFAULTS = List.of(
            // Income
            new Seed("Salary", TransactionType.INCOME, "briefcase", "#10B981"),
            new Seed("Freelance", TransactionType.INCOME, "laptop", "#22D3EE"),
            new Seed("Investments", TransactionType.INCOME, "trending-up", "#34D399"),
            new Seed("Bonus & Gifts", TransactionType.INCOME, "gift", "#A78BFA"),
            new Seed("Other Income", TransactionType.INCOME, "wallet", "#6EE7B7"),
            // Expense
            new Seed("Housing & Rent", TransactionType.EXPENSE, "home", "#3B82F6"),
            new Seed("Food & Dining", TransactionType.EXPENSE, "utensils", "#F59E0B"),
            new Seed("Groceries", TransactionType.EXPENSE, "shopping-basket", "#84CC16"),
            new Seed("Transportation", TransactionType.EXPENSE, "car", "#06B6D4"),
            new Seed("Utilities & Bills", TransactionType.EXPENSE, "zap", "#EAB308"),
            new Seed("Shopping", TransactionType.EXPENSE, "shopping-bag", "#EC4899"),
            new Seed("Healthcare", TransactionType.EXPENSE, "heart-pulse", "#EF4444"),
            new Seed("Entertainment", TransactionType.EXPENSE, "film", "#8B5CF6"),
            new Seed("Subscriptions", TransactionType.EXPENSE, "repeat", "#14B8A6"),
            new Seed("Education", TransactionType.EXPENSE, "graduation-cap", "#6366F1"),
            new Seed("Travel", TransactionType.EXPENSE, "plane", "#0EA5E9"),
            new Seed("Other Expense", TransactionType.EXPENSE, "tag", "#64748B")
    );

    private final CategoryRepository categoryRepository;

    public DefaultCategorySeeder(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional
    public void seedForUser(User user) {
        for (Seed seed : DEFAULTS) {
            if (!categoryRepository.existsByUserIdAndNameIgnoreCaseAndType(user.getId(), seed.name(), seed.type())) {
                Category c = new Category();
                c.setUser(user);
                c.setName(seed.name());
                c.setType(seed.type());
                c.setIcon(seed.icon());
                c.setColor(seed.color());
                c.setDefaultCategory(true);
                categoryRepository.save(c);
            }
        }
    }
}
