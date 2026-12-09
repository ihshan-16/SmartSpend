package com.smartspend.service;

import com.smartspend.entity.Frequency;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RecurringDateTest {

    @Test
    void advancesByFrequency() {
        LocalDate d = LocalDate.of(2026, 1, 31);
        assertEquals(LocalDate.of(2026, 2, 1), RecurringPaymentService.advance(d, Frequency.DAILY));
        assertEquals(LocalDate.of(2026, 2, 7), RecurringPaymentService.advance(d, Frequency.WEEKLY));
        assertEquals(LocalDate.of(2026, 2, 28), RecurringPaymentService.advance(d, Frequency.MONTHLY));
        assertEquals(LocalDate.of(2027, 1, 31), RecurringPaymentService.advance(d, Frequency.YEARLY));
    }
}
