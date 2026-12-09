package com.smartspend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class AnalyticsDto {
    private AnalyticsDto() {}

    public record TransactionItem(String type, Long id, String title, BigDecimal amount, LocalDate date) {}
    public record MonthlyPoint(String label, BigDecimal income, BigDecimal expense, BigDecimal savings) {}
    public record CategoryAmount(String category, BigDecimal amount) {}
    public record DailyAmount(LocalDate date, BigDecimal amount) {}
    public record WeeklyPoint(String label, BigDecimal amount) {}

    public record DashboardSummary(BigDecimal totalBalance, BigDecimal monthIncome, BigDecimal monthExpense,
                                   BigDecimal monthSavings, BigDecimal overallBudget, BigDecimal remainingBudget,
                                   List<TransactionItem> recentTransactions, List<MonthlyPoint> monthlyTrend,
                                   List<CategoryAmount> categorySpending) {}

    public record RangeReport(LocalDate from, LocalDate to, BigDecimal totalIncome, BigDecimal totalExpense,
                              BigDecimal savings, List<CategoryAmount> categories, List<DailyAmount> dailyExpenses) {}
}
