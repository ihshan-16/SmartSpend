package com.smartspend.repository;

import com.smartspend.entity.Expense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    Optional<Expense> findByIdAndUserId(Long id, Long userId);

    List<Expense> findTop5ByUserIdOrderByExpenseDateDescIdDesc(Long userId);

    @Query("SELECT e FROM Expense e WHERE e.user.id = :uid AND e.expenseDate BETWEEN :from AND :to "
         + "AND (:catId IS NULL OR e.category.id = :catId) "
         + "AND (LOWER(COALESCE(e.description, '')) LIKE LOWER(CONCAT('%', :q, '%')) "
         + "     OR LOWER(e.category.name) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Expense> search(@Param("uid") Long uid, @Param("from") LocalDate from, @Param("to") LocalDate to,
                         @Param("catId") Long categoryId, @Param("q") String q, Pageable pageable);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :uid AND e.expenseDate BETWEEN :from AND :to")
    BigDecimal rawSumBetween(@Param("uid") Long uid, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :uid")
    BigDecimal rawSumAll(@Param("uid") Long uid);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :uid AND e.category.id = :catId "
         + "AND e.expenseDate BETWEEN :from AND :to")
    BigDecimal rawSumByCategoryBetween(@Param("uid") Long uid, @Param("catId") Long catId,
                                       @Param("from") LocalDate from, @Param("to") LocalDate to);

    /** Rows of [categoryName, total], biggest first. */
    @Query("SELECT e.category.name, SUM(e.amount) FROM Expense e WHERE e.user.id = :uid "
         + "AND e.expenseDate BETWEEN :from AND :to GROUP BY e.category.name ORDER BY SUM(e.amount) DESC")
    List<Object[]> sumByCategory(@Param("uid") Long uid, @Param("from") LocalDate from, @Param("to") LocalDate to);

    /** Rows of [date, total], oldest first. */
    @Query("SELECT e.expenseDate, SUM(e.amount) FROM Expense e WHERE e.user.id = :uid "
         + "AND e.expenseDate BETWEEN :from AND :to GROUP BY e.expenseDate ORDER BY e.expenseDate")
    List<Object[]> sumByDate(@Param("uid") Long uid, @Param("from") LocalDate from, @Param("to") LocalDate to);

    default BigDecimal sumBetween(Long uid, LocalDate from, LocalDate to) {
        BigDecimal v = rawSumBetween(uid, from, to);
        return v == null ? BigDecimal.ZERO : v;
    }

    default BigDecimal sumAll(Long uid) {
        BigDecimal v = rawSumAll(uid);
        return v == null ? BigDecimal.ZERO : v;
    }

    default BigDecimal sumByCategoryBetween(Long uid, Long catId, LocalDate from, LocalDate to) {
        BigDecimal v = rawSumByCategoryBetween(uid, catId, from, to);
        return v == null ? BigDecimal.ZERO : v;
    }
}
