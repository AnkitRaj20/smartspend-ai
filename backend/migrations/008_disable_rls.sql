-- Disable Row Level Security on all tables
-- We're handling security at the application level with JWT authentication

ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE refresh_tokens DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts DISABLE ROW LEVEL SECURITY;
ALTER TABLE expenses DISABLE ROW LEVEL SECURITY;
ALTER TABLE budget_limits DISABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_expenses DISABLE ROW LEVEL SECURITY;
ALTER TABLE groups DISABLE ROW LEVEL SECURITY;
ALTER TABLE group_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE group_expenses DISABLE ROW LEVEL SECURITY;
ALTER TABLE group_expense_splits DISABLE ROW LEVEL SECURITY;
ALTER TABLE group_settlements DISABLE ROW LEVEL SECURITY;

-- Drop any existing RLS policies (they're not needed)
DROP POLICY IF EXISTS "Users can manage own recurring expenses" ON recurring_expenses;
DROP POLICY IF EXISTS "Users can manage own categories" ON categories;
DROP POLICY IF EXISTS "Users can manage own accounts" ON bank_accounts;
DROP POLICY IF EXISTS "Users can manage own expenses" ON expenses;
DROP POLICY IF EXISTS "Users can manage own budget" ON budget_limits;
