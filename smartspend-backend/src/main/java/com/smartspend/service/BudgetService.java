package com.smartspend.service;

import com.smartspend.dto.BudgetDto.*;
import com.smartspend.entity.Budget;
import com.smartspend.entity.ExpenseCategory;
import com.smartspend.entity.NotificationType;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.BudgetRepository;
import com.smartspend.repository.ExpenseCategoryRepository;
import com.smartspend.repository.ExpenseRepository;
import com.smartspend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class BudgetService {

    private final BudgetRepository budgets;
    private final ExpenseRepository expenses;
    private final ExpenseCategoryRepository categories;
    private final UserRepository users;
    private final NotificationService notifications;

    public BudgetService(BudgetRepository budgets, ExpenseRepository expenses, ExpenseCategoryRepository categories,
                         UserRepository users, NotificationService notifications) {
        this.budgets = budgets;
        this.expenses = expenses;
        this.categories = categories;
        this.users = users;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> list(Long uid, int month, int year) {
        return budgets.findByUserIdAndBudgetMonthAndBudgetYear(uid, month, year).stream()
                .map(b -> toResponse(uid, b)).toList();
    }

    @Transactional
    public BudgetResponse create(Long uid, BudgetRequest req) {
        ensureUnique(uid, req, null);
        Budget b = new Budget();
        b.setUser(users.getReferenceById(uid));
        apply(b, req);
        budgets.save(b);
        evaluate(uid, b);
        return toResponse(uid, b);
    }

    @Transactional
    public BudgetResponse update(Long uid, Long id, BudgetRequest req) {
        Budget b = find(uid, id);
        ensureUnique(uid, req, id);
        apply(b, req);
        evaluate(uid, b);
        return toResponse(uid, b);
    }

    @Transactional
    public void delete(Long uid, Long id) {
        budgets.delete(find(uid, id));
    }

    /** Called after an expense is saved: checks the overall budget and that category's budget for the month. */
    @Transactional
    public void checkAlerts(Long uid, LocalDate expenseDate, Long categoryId) {
        int m = expenseDate.getMonthValue(), y = expenseDate.getYear();
        budgets.findByUserIdAndCategoryIsNullAndBudgetMonthAndBudgetYear(uid, m, y).ifPresent(b -> evaluate(uid, b));
        if (categoryId != null) {
            budgets.findByUserIdAndCategoryIdAndBudgetMonthAndBudgetYear(uid, categoryId, m, y)
                    .ifPresent(b -> evaluate(uid, b));
        }
    }

    // ---------- helpers ----------

    private void evaluate(Long uid, Budget b) {
        BudgetResponse r = toResponse(uid, b);
        String name = r.categoryName() == null ? "overall" : r.categoryName();
        String period = String.format("%02d/%d", r.month(), r.year());
        if (r.percentUsed() >= 100) {
            notifications.create(uid, NotificationType.BUDGET_EXCEEDED,
                    "You have exceeded your " + name + " budget for " + period + " (" + r.percentUsed() + "% used).",
                    "BUDGET_EXCEEDED_" + b.getId());
        } else if (r.percentUsed() >= 80) {
            notifications.create(uid, NotificationType.BUDGET_WARNING,
                    "You have used " + r.percentUsed() + "% of your " + name + " budget for " + period + ".",
                    "BUDGET_80_" + b.getId());
        }
    }

    private BudgetResponse toResponse(Long uid, Budget b) {
        YearMonth ym = YearMonth.of(b.getBudgetYear(), b.getBudgetMonth());
        LocalDate from = ym.atDay(1), to = ym.atEndOfMonth();
        BigDecimal spent = b.getCategory() == null
                ? expenses.sumBetween(uid, from, to)
                : expenses.sumByCategoryBetween(uid, b.getCategory().getId(), from, to);
        double percent = spent.multiply(BigDecimal.valueOf(100))
                .divide(b.getAmountLimit(), 1, RoundingMode.HALF_UP).doubleValue();
        String status = percent >= 100 ? "EXCEEDED" : percent >= 80 ? "WARNING" : "OK";
        return new BudgetResponse(b.getId(),
                b.getCategory() == null ? null : b.getCategory().getId(),
                b.getCategory() == null ? null : b.getCategory().getName(),
                b.getBudgetMonth(), b.getBudgetYear(), b.getAmountLimit(), spent, percent, status);
    }

    private Budget find(Long uid, Long id) {
        return budgets.findByIdAndUserId(id, uid).orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
    }

    private void apply(Budget b, BudgetRequest req) {
        ExpenseCategory category = null;
        if (req.categoryId() != null) {
            category = categories.findById(req.categoryId()).orElseThrow(() -> new BadRequestException("Invalid category"));
        }
        b.setCategory(category);
        b.setBudgetMonth(req.month());
        b.setBudgetYear(req.year());
        b.setAmountLimit(req.amountLimit());
    }

    private void ensureUnique(Long uid, BudgetRequest req, Long ignoreId) {
        var existing = req.categoryId() == null
                ? budgets.findByUserIdAndCategoryIsNullAndBudgetMonthAndBudgetYear(uid, req.month(), req.year())
                : budgets.findByUserIdAndCategoryIdAndBudgetMonthAndBudgetYear(uid, req.categoryId(), req.month(), req.year());
        if (existing.isPresent() && !existing.get().getId().equals(ignoreId)) {
            throw new BadRequestException("A budget for this category and month already exists");
        }
    }
}
