-- FinTrack Database Schema (PostgreSQL 16)
-- Version: V1__init_schema.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. USERS
CREATE TABLE users (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name               VARCHAR(120) NOT NULL,
    email                   VARCHAR(180) NOT NULL,
    password_hash           VARCHAR(255) NOT NULL,
    role                    VARCHAR(20)  NOT NULL DEFAULT 'USER',
    currency                VARCHAR(10)  NOT NULL DEFAULT 'USD',
    monthly_income_target   NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (monthly_income_target >= 0),
    theme_preference        VARCHAR(16)  NOT NULL DEFAULT 'system' CHECK (theme_preference IN ('system', 'light', 'dark')),
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('USER', 'ADMIN'))
);

-- 2. CATEGORIES
CREATE TABLE categories (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(80)  NOT NULL,
    type        VARCHAR(16)  NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    icon        VARCHAR(40)  NOT NULL DEFAULT 'tag',
    color       VARCHAR(20)  NOT NULL DEFAULT '#10B981',
    is_default  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_categories_user_name_type UNIQUE (user_id, name, type)
);

CREATE INDEX idx_categories_user_type ON categories(user_id, type);

-- 3. RECURRING TRANSACTIONS
CREATE TABLE recurring_transactions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id         UUID           NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    title               VARCHAR(150)   NOT NULL,
    type                VARCHAR(16)    NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    amount              NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    payment_method      VARCHAR(24)    NOT NULL DEFAULT 'BANK_TRANSFER'
        CHECK (payment_method IN ('CASH', 'CARD', 'BANK_TRANSFER', 'UPI', 'WALLET', 'OTHER')),
    frequency           VARCHAR(16)    NOT NULL CHECK (frequency IN ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY')),
    start_date          DATE           NOT NULL,
    next_run_date       DATE           NOT NULL,
    end_date            DATE,
    last_generated_date DATE,
    notes               TEXT,
    active              BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_recurring_end_date CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX idx_recurring_due ON recurring_transactions(active, next_run_date);
CREATE INDEX idx_recurring_user ON recurring_transactions(user_id);

-- 4. TRANSACTIONS
CREATE TABLE transactions (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                     UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id                 UUID           NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    recurring_id                UUID           REFERENCES recurring_transactions(id) ON DELETE SET NULL,
    recurring_occurrence_date   DATE,
    type                        VARCHAR(16)    NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    amount                      NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    transaction_date            DATE           NOT NULL,
    payment_method              VARCHAR(24)    NOT NULL DEFAULT 'CARD'
        CHECK (payment_method IN ('CASH', 'CARD', 'BANK_TRANSFER', 'UPI', 'WALLET', 'OTHER')),
    description                 VARCHAR(200)   NOT NULL,
    notes                       TEXT,
    created_at                  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    -- Duplicate-safe recurring generation guaranteed by the database
    CONSTRAINT uq_transactions_recurring_occurrence UNIQUE (recurring_id, recurring_occurrence_date)
);

CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date DESC);
CREATE INDEX idx_transactions_user_type_date ON transactions(user_id, type, transaction_date DESC);
CREATE INDEX idx_transactions_category ON transactions(category_id);

-- 5. BUDGETS
CREATE TABLE budgets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id     UUID           NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    budget_month    INTEGER        NOT NULL CHECK (budget_month BETWEEN 1 AND 12),
    budget_year     INTEGER        NOT NULL CHECK (budget_year BETWEEN 2000 AND 2100),
    limit_amount    NUMERIC(14, 2) NOT NULL CHECK (limit_amount > 0),
    created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_budgets_user_cat_period UNIQUE (user_id, category_id, budget_month, budget_year)
);

CREATE INDEX idx_budgets_user_period ON budgets(user_id, budget_year, budget_month);

-- 6. SAVINGS GOALS
CREATE TABLE savings_goals (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title                   VARCHAR(120)   NOT NULL,
    description             TEXT,
    target_amount           NUMERIC(14, 2) NOT NULL CHECK (target_amount > 0),
    current_amount          NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (current_amount >= 0),
    deadline                DATE,
    icon                    VARCHAR(40)    NOT NULL DEFAULT 'target',
    color                   VARCHAR(20)    NOT NULL DEFAULT '#10B981',
    allow_over_contribution BOOLEAN        NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_savings_goals_user ON savings_goals(user_id);

-- 7. SAVINGS CONTRIBUTIONS
CREATE TABLE savings_contributions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id             UUID           NOT NULL REFERENCES savings_goals(id) ON DELETE CASCADE,
    user_id             UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount              NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    contribution_date   DATE           NOT NULL,
    note                VARCHAR(240),
    created_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_savings_contrib_goal ON savings_contributions(goal_id, contribution_date DESC);
CREATE INDEX idx_savings_contrib_user ON savings_contributions(user_id);
