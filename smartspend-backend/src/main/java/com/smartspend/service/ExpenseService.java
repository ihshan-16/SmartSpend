package com.smartspend.service;

import com.smartspend.dto.ExpenseDto.*;
import com.smartspend.dto.PageResponse;
import com.smartspend.entity.Expense;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.ExpenseCategoryRepository;
import com.smartspend.repository.ExpenseRepository;
import com.smartspend.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ExpenseService {

    private static final LocalDate MIN_DATE = LocalDate.of(1900, 1, 1);
    private static final LocalDate MAX_DATE = LocalDate.of(2999, 12, 31);

    private final ExpenseRepository expenses;
    private final ExpenseCategoryRepository categories;
    private final UserRepository users;
    private final BudgetService budgetService;

    public ExpenseService(ExpenseRepository expenses, ExpenseCategoryRepository categories,
                          UserRepository users, BudgetService budgetService) {
        this.expenses = expenses;
        this.categories = categories;
        this.users = users;
        this.budgetService = budgetService;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categories.findAllByOrderByNameAsc().stream().map(CategoryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ExpenseResponse> list(Long uid, LocalDate from, LocalDate to, Long categoryId,
                                              String q, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "expenseDate", "id"));
        String text = q == null ? "" : q.trim();
        var result = expenses.search(uid, from == null ? MIN_DATE : from, to == null ? MAX_DATE : to,
                categoryId, text, pageable);
        return PageResponse.from(result.map(ExpenseResponse::from));
    }

    @Transactional
    public ExpenseResponse create(Long uid, ExpenseRequest req) {
        Expense e = new Expense();
        e.setUser(users.getReferenceById(uid));
        apply(e, req);
        expenses.save(e);
        budgetService.checkAlerts(uid, e.getExpenseDate(), e.getCategory().getId());
        return ExpenseResponse.from(e);
    }

    @Transactional
    public ExpenseResponse update(Long uid, Long id, ExpenseRequest req) {
        Expense e = find(uid, id);
        apply(e, req);
        expenses.flush(); // make sure the change is in the DB before the budget totals are recalculated
        budgetService.checkAlerts(uid, e.getExpenseDate(), e.getCategory().getId());
        return ExpenseResponse.from(e);
    }

    @Transactional
    public void delete(Long uid, Long id) {
        expenses.delete(find(uid, id));
    }

    private Expense find(Long uid, Long id) {
        return expenses.findByIdAndUserId(id, uid).orElseThrow(() -> new ResourceNotFoundException("Expense not found"));
    }

    private void apply(Expense e, ExpenseRequest r) {
        e.setCategory(categories.findById(r.categoryId()).orElseThrow(() -> new BadRequestException("Invalid category")));
        e.setAmount(r.amount());
        e.setExpenseDate(r.expenseDate());
        e.setDescription(r.description() == null || r.description().isBlank() ? null : r.description().trim());
    }
}
