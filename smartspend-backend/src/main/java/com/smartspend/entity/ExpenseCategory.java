package com.smartspend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "expense_categories")
public class ExpenseCategory extends BaseEntity {

    @Column(nullable = false, unique = true, length = 60)
    private String name;

    public ExpenseCategory() {}
    public ExpenseCategory(String name) { this.name = name; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
