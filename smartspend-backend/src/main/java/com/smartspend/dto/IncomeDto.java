package com.smartspend.dto;

import com.smartspend.entity.Income;
import com.smartspend.entity.IncomeSource;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class IncomeDto {
    private IncomeDto() {}

    public record IncomeRequest(
            @NotNull(message = "Source is required") IncomeSource source,
            @NotNull(message = "Amount is required") @DecimalMin(value = "0.01", message = "Amount must be positive")
            @Digits(integer = 13, fraction = 2) BigDecimal amount,
            @NotNull(message = "Date is required") LocalDate incomeDate,
            @Size(max = 255) String description) {}

    public record IncomeResponse(Long id, IncomeSource source, BigDecimal amount, LocalDate incomeDate, String description) {
        public static IncomeResponse from(Income i) {
            return new IncomeResponse(i.getId(), i.getSource(), i.getAmount(), i.getIncomeDate(), i.getDescription());
        }
    }
}
