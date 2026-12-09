package com.smartspend.controller;

import com.smartspend.dto.BudgetDto.*;
import com.smartspend.entity.User;
import com.smartspend.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService service;

    public BudgetController(BudgetService service) {
        this.service = service;
    }

    @GetMapping
    public List<BudgetResponse> list(@AuthenticationPrincipal User user,
                                     @RequestParam(required = false) Integer month,
                                     @RequestParam(required = false) Integer year) {
        LocalDate now = LocalDate.now();
        return service.list(user.getId(), month == null ? now.getMonthValue() : month, year == null ? now.getYear() : year);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BudgetResponse create(@AuthenticationPrincipal User user, @Valid @RequestBody BudgetRequest request) {
        return service.create(user.getId(), request);
    }

    @PutMapping("/{id}")
    public BudgetResponse update(@AuthenticationPrincipal User user, @PathVariable Long id,
                                 @Valid @RequestBody BudgetRequest request) {
        return service.update(user.getId(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        service.delete(user.getId(), id);
    }
}
