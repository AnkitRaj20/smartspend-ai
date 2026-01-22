-- Run this script to disable RLS on all tables
-- Execute this in your PostgreSQL client (pgAdmin, DBeaver, etc.)
-- Connected to database: finoryx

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

-- Verify RLS is disabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('recurring_expenses', 'expenses', 'categories', 'bank_accounts', 'budget_limits');
