package com.smartspend.config;

import com.smartspend.entity.ExpenseCategory;
import com.smartspend.repository.ExpenseCategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/** Seeds the default expense categories the first time the app starts. */
@Component
public class DataInitializer implements CommandLineRunner {

    private final ExpenseCategoryRepository categories;

    public DataInitializer(ExpenseCategoryRepository categories) {
        this.categories = categories;
    }

    @Override
    public void run(String... args) {
        if (categories.count() > 0) return;
        List.of("Food", "Transport", "Shopping", "Rent", "Healthcare", "Entertainment",
                "Utilities", "Education", "Subscriptions", "EMI & Loans", "Other")
            .forEach(name -> categories.save(new ExpenseCategory(name)));
    }
}
