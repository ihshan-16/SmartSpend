package com.smartspend.repository;

import com.smartspend.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserIdAndBudgetMonthAndBudgetYear(Long userId, int month, int year);
    Optional<Budget> findByIdAndUserId(Long id, Long userId);
    Optional<Budget> findByUserIdAndCategoryIsNullAndBudgetMonthAndBudgetYear(Long userId, int month, int year);
    Optional<Budget> findByUserIdAndCategoryIdAndBudgetMonthAndBudgetYear(Long userId, Long categoryId, int month, int year);
}
