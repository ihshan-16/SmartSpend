package com.smartspend.scheduler;

import com.smartspend.service.RecurringPaymentService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class RecurringPaymentScheduler {

    private final RecurringPaymentService service;

    public RecurringPaymentScheduler(RecurringPaymentService service) {
        this.service = service;
    }

    /** Runs on the cron in application.properties (default: every day at 08:00). */
    @Scheduled(cron = "${app.scheduler.reminder-cron}")
    public void sendReminders() {
        service.sendDueReminders();
    }
}
