package com.fintrack.service;

import com.fintrack.dto.FinanceDtos.*;
import com.fintrack.entity.Transaction;
import com.fintrack.entity.TransactionType;
import com.fintrack.entity.User;
import com.fintrack.repository.SavingsGoalRepository;
import com.fintrack.repository.TransactionRepository;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class DashboardReportService {

    private final TransactionRepository transactionRepository;
    private final TransactionService transactionService;
    private final BudgetService budgetService;
    private final SavingsService savingsService;
    private final SavingsGoalRepository savingsGoalRepository;

    public DashboardReportService(TransactionRepository transactionRepository,
                                  TransactionService transactionService,
                                  BudgetService budgetService,
                                  SavingsService savingsService,
                                  SavingsGoalRepository savingsGoalRepository) {
        this.transactionRepository = transactionRepository;
        this.transactionService = transactionService;
        this.budgetService = budgetService;
        this.savingsService = savingsService;
        this.savingsGoalRepository = savingsGoalRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(UUID userId, int month, int year) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        BigDecimal totalIncome = zeroSafe(transactionRepository.sumByUserIdAndType(userId, TransactionType.INCOME));
        BigDecimal totalExpenses = zeroSafe(transactionRepository.sumByUserIdAndType(userId, TransactionType.EXPENSE));
        BigDecimal availableBalance = totalIncome.subtract(totalExpenses);

        BigDecimal monthlyIncome = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.INCOME, start, end));
        BigDecimal monthlyExpenses = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.EXPENSE, start, end));
        BigDecimal monthlySavings = monthlyIncome.subtract(monthlyExpenses);
        double savingsRate = percentage(monthlySavings, monthlyIncome);

        List<BudgetResponse> budgets = budgetService.listForPeriod(userId, month, year);
        BigDecimal totalBudgetLimit = budgets.stream().map(BudgetResponse::limitAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalBudgetSpent = budgets.stream().map(BudgetResponse::spentAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        double budgetUsagePct = percentage(totalBudgetSpent, totalBudgetLimit);

        List<SavingsGoalResponse> goals = savingsService.listGoals(userId);
        BigDecimal totalSaved = zeroSafe(savingsGoalRepository.sumCurrentAmountByUserId(userId));
        BigDecimal totalTarget = zeroSafe(savingsGoalRepository.sumTargetAmountByUserId(userId));

        List<TransactionResponse> recent = transactionRepository
                .findTop8ByUserIdOrderByTransactionDateDescCreatedAtDesc(userId)
                .stream()
                .map(transactionService::toResponse)
                .toList();

        List<CategorySummary> expenseByCat = buildCategoryBreakdown(userId, TransactionType.EXPENSE, start, end, monthlyExpenses);

        List<MonthlyTrendPoint> trend = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth point = ym.minusMonths(i);
            BigDecimal inc = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.INCOME, point.atDay(1), point.atEndOfMonth()));
            BigDecimal exp = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.EXPENSE, point.atDay(1), point.atEndOfMonth()));
            String label = point.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + String.valueOf(point.getYear()).substring(2);
            trend.add(new MonthlyTrendPoint(label, point.getYear(), point.getMonthValue(), inc, exp, inc.subtract(exp)));
        }

        return new DashboardResponse(
                month, year,
                totalIncome, totalExpenses, availableBalance,
                monthlyIncome, monthlyExpenses, monthlySavings, savingsRate,
                totalBudgetLimit, totalBudgetSpent, budgetUsagePct,
                totalSaved, totalTarget,
                budgets, goals, recent, expenseByCat, trend
        );
    }

    @Transactional(readOnly = true)
    public ReportResponse getReport(UUID userId, int year, Integer month) {
        boolean isMonthly = month != null && month >= 1 && month <= 12;
        LocalDate start = isMonthly ? YearMonth.of(year, month).atDay(1) : LocalDate.of(year, 1, 1);
        LocalDate end = isMonthly ? YearMonth.of(year, month).atEndOfMonth() : LocalDate.of(year, 12, 31);

        BigDecimal totalIncome = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.INCOME, start, end));
        BigDecimal totalExpenses = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.EXPENSE, start, end));
        BigDecimal net = totalIncome.subtract(totalExpenses);
        double rate = percentage(net, totalIncome);

        List<CategorySummary> expBreakdown = buildCategoryBreakdown(userId, TransactionType.EXPENSE, start, end, totalExpenses);
        List<CategorySummary> incBreakdown = buildCategoryBreakdown(userId, TransactionType.INCOME, start, end, totalIncome);

        List<MonthlyTrendPoint> timeline = new ArrayList<>();
        if (isMonthly) {
            YearMonth ym = YearMonth.of(year, month);
            timeline.add(new MonthlyTrendPoint(
                    ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + year,
                    year, month, totalIncome, totalExpenses, net));
        } else {
            for (int m = 1; m <= 12; m++) {
                YearMonth ym = YearMonth.of(year, m);
                BigDecimal inc = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.INCOME, ym.atDay(1), ym.atEndOfMonth()));
                BigDecimal exp = zeroSafe(transactionRepository.sumByUserIdAndTypeBetween(userId, TransactionType.EXPENSE, ym.atDay(1), ym.atEndOfMonth()));
                timeline.add(new MonthlyTrendPoint(
                        Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        year, m, inc, exp, inc.subtract(exp)));
            }
        }

        List<Transaction> txEntities = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(userId, start, end);
        List<TransactionResponse> txList = txEntities.stream().map(transactionService::toResponse).toList();

        return new ReportResponse(
                isMonthly ? "MONTHLY" : "YEARLY",
                year, month,
                totalIncome, totalExpenses, net, rate,
                txList.size(),
                expBreakdown, incBreakdown, timeline, txList
        );
    }

    @Transactional(readOnly = true)
    public byte[] exportCsv(UUID userId, int year, Integer month) {
        ReportResponse report = getReport(userId, year, month);
        StringBuilder sb = new StringBuilder();
        sb.append("Date,Type,Category,Description,Payment Method,Amount,Notes\n");
        for (TransactionResponse tx : report.transactions()) {
            sb.append(csvCell(tx.transactionDate().toString())).append(',')
              .append(csvCell(tx.type().name())).append(',')
              .append(csvCell(tx.categoryName())).append(',')
              .append(csvCell(tx.description())).append(',')
              .append(csvCell(tx.paymentMethod().name())).append(',')
              .append(tx.amount().setScale(2, RoundingMode.HALF_UP).toPlainString()).append(',')
              .append(csvCell(tx.notes() != null ? tx.notes() : ""))
              .append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] exportPdf(User user, int year, Integer month) {
        ReportResponse report = getReport(user.getId(), year, month);
        String currency = user.getCurrency() != null ? user.getCurrency() : "INR";
        String periodTitle = report.periodType().equals("MONTHLY") && month != null
                ? Month.of(month).getDisplayName(TextStyle.FULL, Locale.ENGLISH) + " " + year
                : "Full Year " + year;

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 36, 36, 40, 36);
            PdfWriter.getInstance(doc, out);
            doc.open();

            Color navy = new Color(10, 22, 48);
            Color emerald = new Color(16, 185, 129);
            Color slate = new Color(100, 116, 139);
            Color rose = new Color(225, 29, 72);
            Color lightBg = new Color(241, 245, 249);

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, navy);
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, slate);
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, navy);
            Font cellHeader = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(30, 41, 59));
            Font kpiLabel = FontFactory.getFont(FontFactory.HELVETICA, 9, slate);
            Font kpiVal = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, navy);

            Paragraph header = new Paragraph("FinTrack Financial Report", brandFont);
            doc.add(header);
            Paragraph meta = new Paragraph("Prepared for: " + user.getFullName() + " (" + user.getEmail() + ")  |  Period: " + periodTitle + "  |  Currency: " + currency, subFont);
            meta.setSpacingAfter(14f);
            doc.add(meta);

            // KPI Table
            PdfPTable kpiTable = new PdfPTable(4);
            kpiTable.setWidthPercentage(100);
            kpiTable.setSpacingAfter(16f);
            addKpiCell(kpiTable, "Total Income", formatMoney(currency, report.totalIncome()), emerald, kpiLabel, kpiVal, lightBg);
            addKpiCell(kpiTable, "Total Expenses", formatMoney(currency, report.totalExpenses()), rose, kpiLabel, kpiVal, lightBg);
            addKpiCell(kpiTable, "Net Savings", formatMoney(currency, report.netSavings()), navy, kpiLabel, kpiVal, lightBg);
            addKpiCell(kpiTable, "Savings Rate", String.format(Locale.ENGLISH, "%.1f%%", report.savingsRate()), emerald, kpiLabel, kpiVal, lightBg);
            doc.add(kpiTable);

            // Category Breakdown
            if (!report.expenseBreakdown().isEmpty()) {
                Paragraph sec1 = new Paragraph("Expense Breakdown by Category", sectionFont);
                sec1.setSpacingAfter(6f);
                doc.add(sec1);
                PdfPTable catTable = new PdfPTable(new float[]{4f, 1.5f, 2f, 1.5f});
                catTable.setWidthPercentage(100);
                catTable.setSpacingAfter(16f);
                for (String h : List.of("Category", "Transactions", "Amount (" + currency + ")", "Share")) {
                    PdfPCell c = new PdfPCell(new Phrase(h, cellHeader));
                    c.setBackgroundColor(navy);
                    c.setPadding(6f);
                    c.setBorder(Rectangle.NO_BORDER);
                    catTable.addCell(c);
                }
                for (CategorySummary s : report.expenseBreakdown()) {
                    addRowCell(catTable, s.categoryName(), cellFont);
                    addRowCell(catTable, String.valueOf(s.transactionCount()), cellFont);
                    addRowCell(catTable, s.totalAmount().setScale(2, RoundingMode.HALF_UP).toPlainString(), cellFont);
                    addRowCell(catTable, String.format(Locale.ENGLISH, "%.1f%%", s.percentage()), cellFont);
                }
                doc.add(catTable);
            }

            // Transaction Ledger
            Paragraph sec2 = new Paragraph("Transaction Ledger (" + report.transactionCount() + " records)", sectionFont);
            sec2.setSpacingAfter(6f);
            doc.add(sec2);
            PdfPTable txTable = new PdfPTable(new float[]{1.8f, 1.3f, 2.2f, 3.2f, 1.8f});
            txTable.setWidthPercentage(100);
            for (String h : List.of("Date", "Type", "Category", "Description", "Amount (" + currency + ")")) {
                PdfPCell c = new PdfPCell(new Phrase(h, cellHeader));
                c.setBackgroundColor(navy);
                c.setPadding(6f);
                c.setBorder(Rectangle.NO_BORDER);
                txTable.addCell(c);
            }
            for (TransactionResponse tx : report.transactions()) {
                addRowCell(txTable, tx.transactionDate().toString(), cellFont);
                addRowCell(txTable, tx.type().name(), cellFont);
                addRowCell(txTable, tx.categoryName(), cellFont);
                addRowCell(txTable, tx.description(), cellFont);
                String prefix = tx.type() == TransactionType.INCOME ? "+" : "-";
                addRowCell(txTable, prefix + tx.amount().setScale(2, RoundingMode.HALF_UP).toPlainString(), cellFont);
            }
            if (report.transactions().isEmpty()) {
                PdfPCell empty = new PdfPCell(new Phrase("No transactions recorded for this period.", subFont));
                empty.setColspan(5);
                empty.setPadding(10f);
                txTable.addCell(empty);
            }
            doc.add(txTable);

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("Failed to generate PDF report", e);
        }
    }

    private void addKpiCell(PdfPTable table, String label, String value, Color valColor, Font labelFont, Font baseValFont, Color bg) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(bg);
        cell.setPadding(10f);
        cell.setBorderColor(Color.WHITE);
        cell.setBorderWidth(3f);
        Font valFont = new Font(baseValFont.getFamily(), baseValFont.getSize(), Font.BOLD, valColor);
        cell.addElement(new Phrase(label, labelFont));
        cell.addElement(new Phrase(value, valFont));
        table.addCell(cell);
    }

    private void addRowCell(PdfPTable table, String text, Font font) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setPadding(5f);
        c.setBorderColor(new Color(226, 232, 240));
        table.addCell(c);
    }

    private List<CategorySummary> buildCategoryBreakdown(UUID userId, TransactionType type, LocalDate start, LocalDate end, BigDecimal grandTotal) {
        List<Object[]> rows = transactionRepository.sumByCategoryBetween(userId, type, start, end);
        List<CategorySummary> out = new ArrayList<>();
        for (Object[] r : rows) {
            UUID catId = (UUID) r[0];
            String name = (String) r[1];
            String color = (String) r[2];
            String icon = (String) r[3];
            BigDecimal sum = zeroSafe((BigDecimal) r[4]);
            long count = ((Number) r[5]).longValue();
            out.add(new CategorySummary(catId, name, color, icon, sum, count, percentage(sum, grandTotal)));
        }
        return out;
    }

    private BigDecimal zeroSafe(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }

    private double percentage(BigDecimal part, BigDecimal whole) {
        if (whole == null || whole.compareTo(BigDecimal.ZERO) <= 0) return 0.0;
        return part.multiply(BigDecimal.valueOf(100)).divide(whole, 1, RoundingMode.HALF_UP).doubleValue();
    }

    private String formatMoney(String currency, BigDecimal amount) {
        return currency + " " + amount.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }

    private String csvCell(String v) {
        String safe = v.replace("\"", "\"\"");
        if (safe.contains(",") || safe.contains("\n") || safe.contains("\"")) {
            return "\"" + safe + "\"";
        }
        return safe;
    }
}
