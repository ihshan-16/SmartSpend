package com.smartspend.repository;

import com.smartspend.entity.RecurringPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RecurringPaymentRepository extends JpaRepository<RecurringPayment, Long> {
    List<RecurringPayment> findByUserIdOrderByNextDueDateAsc(Long userId);
    Optional<RecurringPayment> findByIdAndUserId(Long id, Long userId);
    List<RecurringPayment> findByActiveTrueAndNextDueDateLessThanEqual(LocalDate date);
}
