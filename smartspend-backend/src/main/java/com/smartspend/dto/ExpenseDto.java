package com.smartspend.dto;

import com.smartspend.entity.Expense;
import com.smartspend.entity.ExpenseCategory;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class ExpenseDto {
    private ExpenseDto() {}

    public record ExpenseRequest(
            @NotNull(message = "Category is required") Long categoryId,
            @NotNull(message = "Amount is required") @DecimalMin(value = "0.01", message = "Amount must be positive")
            @Digits(integer = 13, fraction = 2) BigDecimal amount,
            @NotNull(message = "Date is required") LocalDate expenseDate,
            @Size(max = 255) String description) {}

    public record ExpenseResponse(Long id, Long categoryId, String categoryName, BigDecimal amount,
                                  LocalDate expenseDate, String description) {
        public static ExpenseResponse from(Expense e) {
            return new ExpenseResponse(e.getId(), e.getCategory().getId(), e.getCategory().getName(),
                    e.getAmount(), e.getExpenseDate(), e.getDescription());
        }
    }

    public record CategoryResponse(Long id, String name) {
        public static CategoryResponse from(ExpenseCategory c) {
            return new CategoryResponse(c.getId(), c.getName());
        }
    }
}
