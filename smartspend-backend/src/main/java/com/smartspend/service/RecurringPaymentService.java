package com.smartspend.service;

import com.smartspend.dto.RecurringDto.*;
import com.smartspend.entity.*;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.ExpenseCategoryRepository;
import com.smartspend.repository.ExpenseRepository;
import com.smartspend.repository.RecurringPaymentRepository;
import com.smartspend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class RecurringPaymentService {

    private final RecurringPaymentRepository payments;
    private final ExpenseCategoryRepository categories;
    private final ExpenseRepository expenses;
    private final UserRepository users;
    private final BudgetService budgetService;
    private final NotificationService notifications;

    public RecurringPaymentService(RecurringPaymentRepository payments, ExpenseCategoryRepository categories,
                                   ExpenseRepository expenses, UserRepository users,
                                   BudgetService budgetService, NotificationService notifications) {
        this.payments = payments;
        this.categories = categories;
        this.expenses = expenses;
        this.users = users;
        this.budgetService = budgetService;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<RecurringResponse> list(Long uid) {
        return payments.findByUserIdOrderByNextDueDateAsc(uid).stream().map(RecurringResponse::from).toList();
    }

    @Transactional
    public RecurringResponse create(Long uid, RecurringRequest req) {
        RecurringPayment p = new RecurringPayment();
        p.setUser(users.getReferenceById(uid));
        apply(p, req);
        return RecurringResponse.from(payments.save(p));
    }

    @Transactional
    public RecurringResponse update(Long uid, Long id, RecurringRequest req) {
        RecurringPayment p = find(uid, id);
        apply(p, req);
        return RecurringResponse.from(p);
    }

    @Transactional
    public void delete(Long uid, Long id) {
        payments.delete(find(uid, id));
    }

    /** Records the payment as an expense dated today, then moves the due date to the next cycle. */
    @Transactional
    public RecurringResponse markPaid(Long uid, Long id) {
        RecurringPayment p = find(uid, id);
        LocalDate today = LocalDate.now();

        Expense e = new Expense();
        e.setUser(users.getReferenceById(uid));
        e.setCategory(p.getCategory());
        e.setAmount(p.getAmount());
        e.setExpenseDate(today);
        e.setDescription(p.getTitle() + " (recurring)");
        expenses.save(e);

        LocalDate next = advance(p.getNextDueDate(), p.getFrequency());
        while (next.isBefore(today)) next = advance(next, p.getFrequency()); // skip stale cycles
        p.setNextDueDate(next);
        p.setLastReminderDate(null);

        budgetService.checkAlerts(uid, today, p.getCategory().getId());
        return RecurringResponse.from(p);
    }

    /** Called by the scheduler: reminders for active payments overdue or due within 3 days (max 1 per day each). */
    @Transactional
    public void sendDueReminders() {
        LocalDate today = LocalDate.now();
        for (RecurringPayment p : payments.findByActiveTrueAndNextDueDateLessThanEqual(today.plusDays(3))) {
            if (today.equals(p.getLastReminderDate())) continue;
            long days = ChronoUnit.DAYS.between(today, p.getNextDueDate());
            String when = days < 0 ? "was due " + (-days) + " day(s) ago"
                    : days == 0 ? "is due today" : "is due in " + days + " day(s)";
            notifications.create(p.getUser().getId(), NotificationType.PAYMENT_DUE,
                    p.getTitle() + " (" + p.getAmount() + ") " + when + ".", null);
            p.setLastReminderDate(today);
        }
    }

    // ---------- helpers ----------

    static LocalDate advance(LocalDate date, Frequency f) {
        return switch (f) {
            case DAILY -> date.plusDays(1);
            case WEEKLY -> date.plusWeeks(1);
            case MONTHLY -> date.plusMonths(1);
            case YEARLY -> date.plusYears(1);
        };
    }

    private RecurringPayment find(Long uid, Long id) {
        return payments.findByIdAndUserId(id, uid).orElseThrow(() -> new ResourceNotFoundException("Recurring payment not found"));
    }

    private void apply(RecurringPayment p, RecurringRequest r) {
        p.setCategory(categories.findById(r.categoryId()).orElseThrow(() -> new BadRequestException("Invalid category")));
        p.setTitle(r.title().trim());
        p.setAmount(r.amount());
        p.setFrequency(r.frequency());
        p.setNextDueDate(r.nextDueDate());
        p.setActive(r.active() == null || r.active());
    }
}
