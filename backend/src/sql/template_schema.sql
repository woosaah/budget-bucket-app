-- User Database Template Schema (budget_user_template)
-- This database is cloned for each new user

-- Create the database (run this separately as superuser)
-- CREATE DATABASE budget_user_template;

-- Connect to budget_user_template before running below:

-- Settings table: stores user preferences (singleton - only 1 row)
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Ensure only one row
  budget_cycle VARCHAR(20) NOT NULL DEFAULT 'fortnightly' CHECK (budget_cycle IN ('weekly', 'fortnightly', 'monthly')),
  cycle_start_day INTEGER NOT NULL DEFAULT 1, -- 1-7 for weekly/fortnightly (Mon-Sun), 1-31 for monthly
  pay_day VARCHAR(20), -- Optional, for reference (e.g., 'Monday', '15th')
  currency VARCHAR(3) NOT NULL DEFAULT 'NZD' CHECK (currency IN ('NZD', 'AUD', 'USD', 'GBP', 'EUR')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Accounts table: bank accounts, mortgages, offset accounts
CREATE TABLE IF NOT EXISTS accounts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  account_type VARCHAR(50) NOT NULL DEFAULT 'checking', -- checking, savings, mortgage, offset, credit_card
  interest_rate DECIMAL(5, 2) DEFAULT 0.00, -- e.g., 6.50 for 6.5%
  current_balance DECIMAL(12, 2) DEFAULT 0.00,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Buckets table: budget categories
CREATE TABLE IF NOT EXISTS buckets (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  budget_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00, -- Amount per cycle (week/fortnight/month)
  current_balance DECIMAL(10, 2) DEFAULT 0.00, -- Current balance for active period
  rollover_enabled BOOLEAN DEFAULT false,
  color VARCHAR(7) NOT NULL DEFAULT '#2196F3', -- Hex color code
  icon VARCHAR(50) DEFAULT 'shopping-cart', -- Icon identifier
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Budget periods table: tracks budget periods (weekly/fortnightly/monthly)
CREATE TABLE IF NOT EXISTS budget_periods (
  id SERIAL PRIMARY KEY,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  period_type VARCHAR(20) NOT NULL CHECK (period_type IN ('weekly', 'fortnightly', 'monthly')),
  is_current BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_dates CHECK (end_date >= start_date)
);

-- Transactions table: financial transactions
CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  account_id INTEGER REFERENCES accounts(id) ON DELETE SET NULL,
  bucket_id INTEGER REFERENCES buckets(id) ON DELETE SET NULL,
  period_id INTEGER REFERENCES budget_periods(id) ON DELETE SET NULL,
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT NOT NULL,
  merchant VARCHAR(255),
  transaction_date DATE NOT NULL,
  transaction_type VARCHAR(20) NOT NULL DEFAULT 'expense' CHECK (transaction_type IN ('expense', 'income', 'transfer')),
  is_imported BOOLEAN DEFAULT false,
  import_batch_id INTEGER,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Category rules table: auto-categorization rules
CREATE TABLE IF NOT EXISTS category_rules (
  id SERIAL PRIMARY KEY,
  merchant_pattern VARCHAR(255) NOT NULL,
  bucket_id INTEGER NOT NULL REFERENCES buckets(id) ON DELETE CASCADE,
  match_type VARCHAR(20) NOT NULL DEFAULT 'contains' CHECK (match_type IN ('contains', 'starts_with', 'ends_with', 'exact', 'regex')),
  auto_apply BOOLEAN DEFAULT true,
  priority INTEGER DEFAULT 0, -- Higher priority = checked first
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bucket snapshots table: historical bucket states per period
CREATE TABLE IF NOT EXISTS bucket_snapshots (
  id SERIAL PRIMARY KEY,
  period_id INTEGER NOT NULL REFERENCES budget_periods(id) ON DELETE CASCADE,
  bucket_id INTEGER NOT NULL REFERENCES buckets(id) ON DELETE CASCADE,
  allocated DECIMAL(10, 2) NOT NULL DEFAULT 0.00, -- Budget amount allocated
  spent DECIMAL(10, 2) NOT NULL DEFAULT 0.00, -- Amount spent
  rollover_from_previous DECIMAL(10, 2) DEFAULT 0.00, -- Rolled over from previous period
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(period_id, bucket_id)
);

-- Import history table: tracks CSV imports
CREATE TABLE IF NOT EXISTS import_history (
  id SERIAL PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  row_count INTEGER NOT NULL DEFAULT 0,
  successful_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  import_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_accounts_is_active ON accounts(is_active);
CREATE INDEX IF NOT EXISTS idx_buckets_is_active ON buckets(is_active);
CREATE INDEX IF NOT EXISTS idx_budget_periods_is_current ON budget_periods(is_current);
CREATE INDEX IF NOT EXISTS idx_budget_periods_dates ON budget_periods(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_transactions_bucket_id ON transactions(bucket_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_period_id ON transactions(period_id);
CREATE INDEX IF NOT EXISTS idx_category_rules_priority ON category_rules(priority DESC);
CREATE INDEX IF NOT EXISTS idx_category_rules_is_active ON category_rules(is_active);
CREATE INDEX IF NOT EXISTS idx_bucket_snapshots_period_bucket ON bucket_snapshots(period_id, bucket_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_buckets_updated_at BEFORE UPDATE ON buckets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_category_rules_updated_at BEFORE UPDATE ON category_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
