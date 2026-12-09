package com.smartspend.repository;

import com.smartspend.entity.Income;
import com.smartspend.entity.IncomeSource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface IncomeRepository extends JpaRepository<Income, Long> {

    Optional<Income> findByIdAndUserId(Long id, Long userId);

    List<Income> findTop5ByUserIdOrderByIncomeDateDescIdDesc(Long userId);

    @Query("SELECT i FROM Income i WHERE i.user.id = :uid AND i.incomeDate BETWEEN :from AND :to "
         + "AND (:source IS NULL OR i.source = :source)")
    Page<Income> search(@Param("uid") Long uid, @Param("from") LocalDate from, @Param("to") LocalDate to,
                        @Param("source") IncomeSource source, Pageable pageable);

    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :uid AND i.incomeDate BETWEEN :from AND :to")
    BigDecimal rawSumBetween(@Param("uid") Long uid, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :uid")
    BigDecimal rawSumAll(@Param("uid") Long uid);

    // SUM() returns NULL when there are no rows, so these wrappers turn NULL into 0.
    default BigDecimal sumBetween(Long uid, LocalDate from, LocalDate to) {
        BigDecimal v = rawSumBetween(uid, from, to);
        return v == null ? BigDecimal.ZERO : v;
    }

    default BigDecimal sumAll(Long uid) {
        BigDecimal v = rawSumAll(uid);
        return v == null ? BigDecimal.ZERO : v;
    }
}
