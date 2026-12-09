package com.smartspend.service;

import com.smartspend.dto.AnalyticsDto.*;
import com.smartspend.exception.BadRequestException;
import com.smartspend.repository.BudgetRepository;
import com.smartspend.repository.ExpenseRepository;
import com.smartspend.repository.IncomeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/** All money maths lives here (and in BudgetService) - never in the AI. */
@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private static final DateTimeFormatter MONTH_LABEL = DateTimeFormatter.ofPattern("MMM yy", Locale.ENGLISH);
    private static final DateTimeFormatter DAY_LABEL = DateTimeFormatter.ofPattern("dd MMM", Locale.ENGLISH);

    private final IncomeRepository incomes;
    private final ExpenseRepository expenses;
    private final BudgetRepository budgets;

    public AnalyticsService(IncomeRepository incomes, ExpenseRepository expenses, BudgetRepository budgets) {
        this.incomes = incomes;
        this.expenses = expenses;
        this.budgets = budgets;
    }

    public DashboardSummary dashboard(Long uid) {
        LocalDate today = LocalDate.now();
        YearMonth ym = YearMonth.from(today);
        LocalDate from = ym.atDay(1), to = ym.atEndOfMonth();

        BigDecimal totalBalance = incomes.sumAll(uid).subtract(expenses.sumAll(uid));
        BigDecimal monthIncome = incomes.sumBetween(uid, from, to);
        BigDecimal monthExpense = expenses.sumBetween(uid, from, to);

        BigDecimal overall = budgets.findByUserIdAndCategoryIsNullAndBudgetMonthAndBudgetYear(uid, ym.getMonthValue(), ym.getYear())
                .map(b -> b.getAmountLimit()).orElse(null);
        BigDecimal remaining = overall == null ? null : overall.subtract(monthExpense);

        return new DashboardSummary(totalBalance, monthIncome, monthExpense, monthIncome.subtract(monthExpense),
                overall, remaining, recentTransactions(uid), monthlyTrend(uid, 6), categorySpending(uid, from, to));
    }

    public List<TransactionItem> recentTransactions(Long uid) {
        List<TransactionItem> items = new ArrayList<>();
        incomes.findTop5ByUserIdOrderByIncomeDateDescIdDesc(uid).forEach(i -> items.add(new TransactionItem(
                "INCOME", i.getId(),
                i.getDescription() != null ? i.getDescription() : i.getSource().name(),
                i.getAmount(), i.getIncomeDate())));
        expenses.findTop5ByUserIdOrderByExpenseDateDescIdDesc(uid).forEach(e -> items.add(new TransactionItem(
                "EXPENSE", e.getId(),
                e.getDescription() != null ? e.getDescription() : e.getCategory().getName(),
                e.getAmount(), e.getExpenseDate())));
        items.sort(Comparator.comparing(TransactionItem::date, Comparator.reverseOrder()));
        return items.size() > 5 ? new ArrayList<>(items.subList(0, 5)) : items;
    }

    /** Income, expense and savings for each of the last N months (oldest first). */
    public List<MonthlyPoint> monthlyTrend(Long uid, int months) {
        int n = Math.min(Math.max(months, 1), 24);
        List<MonthlyPoint> result = new ArrayList<>();
        for (int i = n - 1; i >= 0; i--) {
            YearMonth ym = YearMonth.now().minusMonths(i);
            BigDecimal inc = incomes.sumBetween(uid, ym.atDay(1), ym.atEndOfMonth());
            BigDecimal exp = expenses.sumBetween(uid, ym.atDay(1), ym.atEndOfMonth());
            result.add(new MonthlyPoint(ym.format(MONTH_LABEL), inc, exp, inc.subtract(exp)));
        }
        return result;
    }

    public List<CategoryAmount> categorySpending(Long uid, LocalDate from, LocalDate to) {
        return expenses.sumByCategory(uid, from, to).stream()
                .map(r -> new CategoryAmount((String) r[0], (BigDecimal) r[1])).toList();
    }

    /** Total spending for each of the last N weeks (each week = 7 days, last one ends today). */
    public List<WeeklyPoint> weeklySpending(Long uid, int weeks) {
        int n = Math.min(Math.max(weeks, 1), 26);
        LocalDate today = LocalDate.now();
        List<WeeklyPoint> result = new ArrayList<>();
        for (int i = n - 1; i >= 0; i--) {
            LocalDate end = today.minusWeeks(i);
            LocalDate start = end.minusDays(6);
            result.add(new WeeklyPoint(start.format(DAY_LABEL) + " - " + end.format(DAY_LABEL),
                    expenses.sumBetween(uid, start, end)));
        }
        return result;
    }

    public RangeReport rangeReport(Long uid, LocalDate from, LocalDate to) {
        if (from.isAfter(to)) throw new BadRequestException("'from' date must not be after 'to' date");
        if (from.plusYears(5).isBefore(to)) throw new BadRequestException("Date range cannot exceed 5 years");
        BigDecimal inc = incomes.sumBetween(uid, from, to);
        BigDecimal exp = expenses.sumBetween(uid, from, to);
        List<DailyAmount> daily = expenses.sumByDate(uid, from, to).stream()
                .map(r -> new DailyAmount((LocalDate) r[0], (BigDecimal) r[1])).toList();
        return new RangeReport(from, to, inc, exp, inc.subtract(exp), categorySpending(uid, from, to), daily);
    }
}
