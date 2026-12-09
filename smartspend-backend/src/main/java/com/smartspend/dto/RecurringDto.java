package com.smartspend.dto;

import com.smartspend.entity.Frequency;
import com.smartspend.entity.RecurringPayment;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public final class RecurringDto {
    private RecurringDto() {}

    public record RecurringRequest(
            @NotBlank(message = "Title is required") @Size(max = 100) String title,
            @NotNull(message = "Category is required") Long categoryId,
            @NotNull(message = "Amount is required") @DecimalMin(value = "0.01", message = "Amount must be positive")
            @Digits(integer = 13, fraction = 2) BigDecimal amount,
            @NotNull(message = "Frequency is required") Frequency frequency,
            @NotNull(message = "Next due date is required") LocalDate nextDueDate,
            Boolean active) {}

    public record RecurringResponse(Long id, String title, Long categoryId, String categoryName, BigDecimal amount,
                                    Frequency frequency, LocalDate nextDueDate, boolean active, long daysUntilDue) {
        public static RecurringResponse from(RecurringPayment r) {
            return new RecurringResponse(r.getId(), r.getTitle(), r.getCategory().getId(), r.getCategory().getName(),
                    r.getAmount(), r.getFrequency(), r.getNextDueDate(), r.isActive(),
                    ChronoUnit.DAYS.between(LocalDate.now(), r.getNextDueDate()));
        }
    }
}
