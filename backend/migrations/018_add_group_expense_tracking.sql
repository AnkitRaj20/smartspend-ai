-- Add group_expense_id to expenses table for cascade deletion tracking
-- This allows us to track which personal expenses were created from group expenses
-- and automatically delete them when the group expense is deleted

ALTER TABLE expenses 
ADD COLUMN IF NOT EXISTS group_expense_id UUID REFERENCES group_expenses(id) ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_expenses_group_expense_id ON expenses(group_expense_id);

-- Add comment to document the purpose
COMMENT ON COLUMN expenses.group_expense_id IS 'Reference to group expense if this personal expense was created via record_in_personal option';
