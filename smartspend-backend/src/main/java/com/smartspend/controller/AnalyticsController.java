package com.smartspend.controller;

import com.smartspend.dto.AnalyticsDto.*;
import com.smartspend.entity.User;
import com.smartspend.service.AnalyticsService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService service;

    public AnalyticsController(AnalyticsService service) {
        this.service = service;
    }

    @GetMapping("/dashboard")
    public DashboardSummary dashboard(@AuthenticationPrincipal User user) {
        return service.dashboard(user.getId());
    }

    @GetMapping("/monthly")
    public List<MonthlyPoint> monthly(@AuthenticationPrincipal User user, @RequestParam(defaultValue = "6") int months) {
        return service.monthlyTrend(user.getId(), months);
    }

    @GetMapping("/categories")
    public List<CategoryAmount> categories(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        YearMonth now = YearMonth.now();
        return service.categorySpending(user.getId(), from == null ? now.atDay(1) : from, to == null ? now.atEndOfMonth() : to);
    }

    @GetMapping("/weekly")
    public List<WeeklyPoint> weekly(@AuthenticationPrincipal User user, @RequestParam(defaultValue = "8") int weeks) {
        return service.weeklySpending(user.getId(), weeks);
    }

    @GetMapping("/report")
    public RangeReport report(
            @AuthenticationPrincipal User user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.rangeReport(user.getId(), from, to);
    }
}
