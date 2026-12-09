package com.smartspend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public final class BudgetDto {
    private BudgetDto() {}

    /** categoryId = null means the overall monthly budget. */
    public record BudgetRequest(
            Long categoryId,
            @NotNull @Min(1) @Max(12) Integer month,
            @NotNull @Min(2000) @Max(2100) Integer year,
            @NotNull(message = "Budget amount is required") @DecimalMin(value = "0.01", message = "Amount must be positive")
            @Digits(integer = 13, fraction = 2) BigDecimal amountLimit) {}

    /** status is OK, WARNING (>= 80%) or EXCEEDED (>= 100%). */
    public record BudgetResponse(Long id, Long categoryId, String categoryName, int month, int year,
                                 BigDecimal amountLimit, BigDecimal spent, double percentUsed, String status) {}
}
