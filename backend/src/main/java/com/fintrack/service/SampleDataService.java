package com.fintrack.service;

import com.fintrack.entity.*;
import com.fintrack.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Map;

@Service
public class SampleDataService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final SavingsContributionRepository contributionRepository;
    private final RecurringTransactionRepository recurringRepository;
    private final DefaultCategorySeeder categorySeeder;

    public SampleDataService(CategoryRepository categoryRepository,
                             TransactionRepository transactionRepository,
                             BudgetRepository budgetRepository,
                             SavingsGoalRepository savingsGoalRepository,
                             SavingsContributionRepository contributionRepository,
                             RecurringTransactionRepository recurringRepository,
                             DefaultCategorySeeder categorySeeder) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.savingsGoalRepository = savingsGoalRepository;
        this.contributionRepository = contributionRepository;
        this.recurringRepository = recurringRepository;
        this.categorySeeder = categorySeeder;
    }

    @Transactional
    public Map<String, Object> seedSampleData(User user) {
        if (transactionRepository.existsByUserId(user.getId())) {
            return Map.of("seeded", false, "message", "Your account already has transactions. Sample data is only added to empty accounts.");
        }
        categorySeeder.seedForUser(user);

        YearMonth now = YearMonth.now();
        int createdTx = 0;

        for (int i = 5; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            LocalDate base = ym.atDay(1);

            createdTx += addTx(user, "Salary", TransactionType.INCOME, "85000.00", base.withDayOfMonth(1), PaymentMethod.BANK_TRANSFER, "Monthly Salary");
            if (i % 2 == 0) {
                createdTx += addTx(user, "Freelance", TransactionType.INCOME, "18500.00", base.withDayOfMonth(Math.min(14, ym.lengthOfMonth())), PaymentMethod.BANK_TRANSFER, "UI/UX Consulting Project");
            }
            if (i == 1 || i == 4) {
                createdTx += addTx(user, "Investments", TransactionType.INCOME, "6200.00", base.withDayOfMonth(Math.min(20, ym.lengthOfMonth())), PaymentMethod.BANK_TRANSFER, "Mutual Fund Dividend");
            }

            createdTx += addTx(user, "Housing & Rent", TransactionType.EXPENSE, "22000.00", base.withDayOfMonth(3), PaymentMethod.BANK_TRANSFER, "Apartment Monthly Rent");
            createdTx += addTx(user, "Groceries", TransactionType.EXPENSE, String.valueOf(5800 + (i * 350)), base.withDayOfMonth(7), PaymentMethod.UPI, "Fresh Market & Pantry");
            createdTx += addTx(user, "Utilities & Bills", TransactionType.EXPENSE, String.valueOf(3400 + (i * 180)), base.withDayOfMonth(9), PaymentMethod.UPI, "Electricity & Fiber Internet");
            createdTx += addTx(user, "Food & Dining", TransactionType.EXPENSE, String.valueOf(4200 + ((5 - i) * 290)), base.withDayOfMonth(12), PaymentMethod.CARD, "Weekend Restaurants & Cafe");
            createdTx += addTx(user, "Transportation", TransactionType.EXPENSE, String.valueOf(2600 + (i * 150)), base.withDayOfMonth(15), PaymentMethod.UPI, "Metro Pass & Fuel");
            createdTx += addTx(user, "Subscriptions", TransactionType.EXPENSE, "1499.00", base.withDayOfMonth(18), PaymentMethod.CARD, "Cloud, Music & Streaming");
            if (i == 0 || i == 2 || i == 4) {
                createdTx += addTx(user, "Shopping", TransactionType.EXPENSE, String.valueOf(6400 + (i * 500)), base.withDayOfMonth(Math.min(22, ym.lengthOfMonth())), PaymentMethod.CARD, "Apparel & Desk Gear");
            }
            if (i == 0 || i == 3) {
                createdTx += addTx(user, "Healthcare", TransactionType.EXPENSE, "2450.00", base.withDayOfMonth(Math.min(24, ym.lengthOfMonth())), PaymentMethod.CARD, "Pharmacy & Wellness Check");
            }
            if (i == 1) {
                createdTx += addTx(user, "Travel", TransactionType.EXPENSE, "14500.00", base.withDayOfMonth(21), PaymentMethod.CARD, "Weekend Hill Station Trip");
            }
        }

        // Budgets for current month
        addBudget(user, "Housing & Rent", now.getMonthValue(), now.getYear(), "24000.00");
        addBudget(user, "Groceries", now.getMonthValue(), now.getYear(), "8500.00");
        addBudget(user, "Food & Dining", now.getMonthValue(), now.getYear(), "6500.00");
        addBudget(user, "Transportation", now.getMonthValue(), now.getYear(), "4000.00");
        addBudget(user, "Utilities & Bills", now.getMonthValue(), now.getYear(), "4500.00");
        addBudget(user, "Shopping", now.getMonthValue(), now.getYear(), "6000.00");

        // Savings Goals
        addGoal(user, "Emergency Fund Vault", "6 months of essential living expenses", "300000.00", "185000.00", now.plusMonths(8).atEndOfMonth(), "shield-check", "#10B981");
        addGoal(user, "MacBook Pro Upgrade", "Workstation laptop for development", "180000.00", "112000.00", now.plusMonths(5).atEndOfMonth(), "laptop", "#22D3EE");
        addGoal(user, "Japan Autumn Trip", "Flights, rail pass and hotels", "220000.00", "64000.00", now.plusMonths(11).atEndOfMonth(), "plane", "#8B5CF6");

        // Recurring Transactions
        addRecurring(user, "Housing & Rent", "Apartment Rent", TransactionType.EXPENSE, "22000.00", PaymentMethod.BANK_TRANSFER, RecurrenceFrequency.MONTHLY, now.plusMonths(1).atDay(3));
        addRecurring(user, "Salary", "Monthly Salary", TransactionType.INCOME, "85000.00", PaymentMethod.BANK_TRANSFER, RecurrenceFrequency.MONTHLY, now.plusMonths(1).atDay(1));
        addRecurring(user, "Subscriptions", "Streaming & Cloud Suite", TransactionType.EXPENSE, "1499.00", PaymentMethod.CARD, RecurrenceFrequency.MONTHLY, now.plusMonths(1).atDay(18));

        return Map.of("seeded", true, "transactionsCreated", createdTx, "message", "Sample financial records inserted into PostgreSQL.");
    }

    private int addTx(User user, String catName, TransactionType type, String amount, LocalDate date, PaymentMethod method, String desc) {
        Category cat = categoryRepository.findByUserIdAndNameIgnoreCaseAndType(user.getId(), catName, type).orElse(null);
        if (cat == null) return 0;
        Transaction t = new Transaction();
        t.setUser(user);
        t.setCategory(cat);
        t.setType(type);
        t.setAmount(new BigDecimal(amount));
        t.setTransactionDate(date);
        t.setPaymentMethod(method);
        t.setDescription(desc);
        transactionRepository.save(t);
        return 1;
    }

    private void addBudget(User user, String catName, int month, int year, String limit) {
        Category cat = categoryRepository.findByUserIdAndNameIgnoreCaseAndType(user.getId(), catName, TransactionType.EXPENSE).orElse(null);
        if (cat == null) return;
        if (budgetRepository.existsByUserIdAndCategoryIdAndBudgetMonthAndBudgetYear(user.getId(), cat.getId(), month, year)) return;
        Budget b = new Budget();
        b.setUser(user);
        b.setCategory(cat);
        b.setBudgetMonth(month);
        b.setBudgetYear(year);
        b.setLimitAmount(new BigDecimal(limit));
        budgetRepository.save(b);
    }

    private void addGoal(User user, String title, String desc, String target, String initial, LocalDate deadline, String icon, String color) {
        SavingsGoal g = new SavingsGoal();
        g.setUser(user);
        g.setTitle(title);
        g.setDescription(desc);
        g.setTargetAmount(new BigDecimal(target));
        g.setCurrentAmount(new BigDecimal(initial));
        g.setDeadline(deadline);
        g.setIcon(icon);
        g.setColor(color);
        g.setAllowOverContribution(false);
        SavingsGoal saved = savingsGoalRepository.save(g);

        SavingsContribution c = new SavingsContribution();
        c.setGoal(saved);
        c.setUser(user);
        c.setAmount(new BigDecimal(initial));
        c.setContributionDate(LocalDate.now().minusDays(7));
        c.setNote("Opening balance deposit");
        contributionRepository.save(c);
    }

    private void addRecurring(User user, String catName, String title, TransactionType type, String amount, PaymentMethod method, RecurrenceFrequency freq, LocalDate nextRun) {
        Category cat = categoryRepository.findByUserIdAndNameIgnoreCaseAndType(user.getId(), catName, type).orElse(null);
        if (cat == null) return;
        RecurringTransaction r = new RecurringTransaction();
        r.setUser(user);
        r.setCategory(cat);
        r.setTitle(title);
        r.setType(type);
        r.setAmount(new BigDecimal(amount));
        r.setPaymentMethod(method);
        r.setFrequency(freq);
        r.setStartDate(nextRun);
        r.setNextRunDate(nextRun);
        r.setActive(true);
        recurringRepository.save(r);
    }
}
