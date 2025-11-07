-- Seed Data for Template Database
-- This data is inserted into budget_user_template and cloned for each new user

-- Insert default settings (fortnightly cycle starting Monday)
INSERT INTO settings (id, budget_cycle, cycle_start_day, pay_day, currency)
VALUES (1, 'fortnightly', 1, 'Monday', 'NZD')
ON CONFLICT (id) DO NOTHING;

-- Insert default account
INSERT INTO accounts (name, account_type, interest_rate, current_balance, display_order)
VALUES ('Main Account', 'checking', 0.00, 0.00, 1);

-- Insert default buckets
INSERT INTO buckets (name, budget_amount, current_balance, rollover_enabled, color, icon, display_order) VALUES
('Groceries', 400.00, 400.00, true, '#4CAF50', 'shopping-cart', 1),
('Petrol', 200.00, 200.00, false, '#2196F3', 'gas-pump', 2),
('Entertainment', 150.00, 150.00, false, '#9C27B0', 'film', 3),
('Utilities', 300.00, 300.00, false, '#FF9800', 'bolt', 4),
('Healthcare', 100.00, 100.00, true, '#F44336', 'heartbeat', 5),
('Miscellaneous', 150.00, 150.00, false, '#607D8B', 'box', 6);

-- Create initial budget period based on current date
-- Note: This should be calculated dynamically when cloning the database
-- The application will create the first period based on the user's start date
-- This is just a placeholder example:

-- Example: If today is Nov 7, 2025, and cycle is fortnightly starting Monday
-- Find the Monday of current week (Nov 4) and create a 14-day period
-- INSERT INTO budget_periods (start_date, end_date, period_type, is_current)
-- VALUES ('2025-11-04', '2025-11-17', 'fortnightly', true);

-- Insert some example categorization rules
INSERT INTO category_rules (merchant_pattern, bucket_id, match_type, priority, auto_apply) VALUES
('countdown', (SELECT id FROM buckets WHERE name = 'Groceries'), 'contains', 10, true),
('pak n save', (SELECT id FROM buckets WHERE name = 'Groceries'), 'contains', 10, true),
('new world', (SELECT id FROM buckets WHERE name = 'Groceries'), 'contains', 10, true),
('fresh choice', (SELECT id FROM buckets WHERE name = 'Groceries'), 'contains', 10, true),
('bp petrol', (SELECT id FROM buckets WHERE name = 'Petrol'), 'contains', 10, true),
('z energy', (SELECT id FROM buckets WHERE name = 'Petrol'), 'contains', 10, true),
('mobil', (SELECT id FROM buckets WHERE name = 'Petrol'), 'contains', 10, true),
('caltex', (SELECT id FROM buckets WHERE name = 'Petrol'), 'contains', 10, true),
('netflix', (SELECT id FROM buckets WHERE name = 'Entertainment'), 'contains', 10, true),
('spotify', (SELECT id FROM buckets WHERE name = 'Entertainment'), 'contains', 10, true),
('cinema', (SELECT id FROM buckets WHERE name = 'Entertainment'), 'contains', 10, true),
('power bill', (SELECT id FROM buckets WHERE name = 'Utilities'), 'contains', 10, true),
('internet', (SELECT id FROM buckets WHERE name = 'Utilities'), 'contains', 10, true),
('water bill', (SELECT id FROM buckets WHERE name = 'Utilities'), 'contains', 10, true);

-- Note: The application will need to create bucket_snapshots when periods are created
