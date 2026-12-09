-- SmartSpend AI - reference schema (MySQL 8.0)
-- You do NOT have to run this: Hibernate creates/updates these tables automatically
-- (spring.jpa.hibernate.ddl-auto=update). It is here so you can read the design,
-- recreate the DB by hand, or show the ER structure in interviews.

CREATE DATABASE IF NOT EXISTS smartspend_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smartspend_db;

CREATE TABLE users (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,              -- BCrypt hash
  theme       VARCHAR(10)  NOT NULL DEFAULT 'light',
  created_at  DATETIME(6)  NOT NULL,
  updated_at  DATETIME(6)  NOT NULL
);

CREATE TABLE expense_categories (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(60) NOT NULL UNIQUE,
  created_at  DATETIME(6) NOT NULL,
  updated_at  DATETIME(6) NOT NULL
);

CREATE TABLE income (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id      BIGINT NOT NULL,
  source       VARCHAR(20) NOT NULL,              -- SALARY, FREELANCE, BUSINESS, INVESTMENT, GIFT, OTHER
  amount       DECIMAL(15,2) NOT NULL,
  income_date  DATE NOT NULL,
  description  VARCHAR(255),
  created_at   DATETIME(6) NOT NULL,
  updated_at   DATETIME(6) NOT NULL,
  CONSTRAINT fk_income_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_income_user_date (user_id, income_date)
);

CREATE TABLE expenses (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id       BIGINT NOT NULL,
  category_id   BIGINT NOT NULL,
  amount        DECIMAL(15,2) NOT NULL,
  expense_date  DATE NOT NULL,
  description   VARCHAR(255),
  created_at    DATETIME(6) NOT NULL,
  updated_at    DATETIME(6) NOT NULL,
  CONSTRAINT fk_expense_user     FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_expense_category FOREIGN KEY (category_id) REFERENCES expense_categories(id),
  INDEX idx_expense_user_date (user_id, expense_date)
);

CREATE TABLE budgets (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id       BIGINT NOT NULL,
  category_id   BIGINT NULL,                      -- NULL = overall monthly budget
  budget_month  INT NOT NULL,
  budget_year   INT NOT NULL,
  amount_limit  DECIMAL(15,2) NOT NULL,
  created_at    DATETIME(6) NOT NULL,
  updated_at    DATETIME(6) NOT NULL,
  CONSTRAINT fk_budget_user     FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_budget_category FOREIGN KEY (category_id) REFERENCES expense_categories(id)
);

CREATE TABLE recurring_payments (
  id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id            BIGINT NOT NULL,
  category_id        BIGINT NOT NULL,
  title              VARCHAR(100) NOT NULL,
  amount             DECIMAL(15,2) NOT NULL,
  frequency          VARCHAR(10) NOT NULL,        -- DAILY, WEEKLY, MONTHLY, YEARLY
  next_due_date      DATE NOT NULL,
  active             BIT NOT NULL DEFAULT 1,
  last_reminder_date DATE NULL,
  created_at         DATETIME(6) NOT NULL,
  updated_at         DATETIME(6) NOT NULL,
  CONSTRAINT fk_rec_user     FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rec_category FOREIGN KEY (category_id) REFERENCES expense_categories(id)
);

CREATE TABLE notifications (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT NOT NULL,
  type        VARCHAR(20) NOT NULL,               -- BUDGET_WARNING, BUDGET_EXCEEDED, PAYMENT_DUE, INFO
  message     VARCHAR(500) NOT NULL,
  is_read     BIT NOT NULL DEFAULT 0,
  alert_key   VARCHAR(100) NULL,                  -- prevents duplicate budget alerts
  created_at  DATETIME(6) NOT NULL,
  updated_at  DATETIME(6) NOT NULL,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE ai_insights (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT NOT NULL,
  question    VARCHAR(500) NOT NULL,
  answer      TEXT NOT NULL,
  created_at  DATETIME(6) NOT NULL,
  updated_at  DATETIME(6) NOT NULL,
  CONSTRAINT fk_ai_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Default categories (the app also seeds these automatically on first start)
INSERT INTO expense_categories (name, created_at, updated_at)
SELECT n, NOW(6), NOW(6) FROM (
  SELECT 'Food' n UNION SELECT 'Transport' UNION SELECT 'Shopping' UNION SELECT 'Rent'
  UNION SELECT 'Healthcare' UNION SELECT 'Entertainment' UNION SELECT 'Utilities'
  UNION SELECT 'Education' UNION SELECT 'Subscriptions' UNION SELECT 'EMI & Loans' UNION SELECT 'Other'
) t WHERE NOT EXISTS (SELECT 1 FROM expense_categories);
