-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  bank_account_id UUID REFERENCES bank_accounts(id) ON DELETE SET NULL,
  amount DECIMAL(12,2) NOT NULL,
  description TEXT,
  date DATE DEFAULT CURRENT_DATE,
  is_recurring BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_expenses_category_id ON expenses(category_id);
CREATE INDEX IF NOT EXISTS idx_expenses_bank_account_id ON expenses(bank_account_id);

-- Function to update bank account balance when expense is added or deleted
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Deduct amount from bank account when expense is created
    UPDATE bank_accounts
    SET current_balance = current_balance - NEW.amount
    WHERE id = NEW.bank_account_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- Refund amount to bank account when expense is deleted
    UPDATE bank_accounts
    SET current_balance = current_balance + OLD.amount
    WHERE id = OLD.bank_account_id;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Handle account or amount changes
    IF OLD.bank_account_id IS NOT NULL THEN
      -- Refund old amount
      UPDATE bank_accounts
      SET current_balance = current_balance + OLD.amount
      WHERE id = OLD.bank_account_id;
    END IF;
    
    IF NEW.bank_account_id IS NOT NULL THEN
      -- Deduct new amount
      UPDATE bank_accounts
      SET current_balance = current_balance - NEW.amount
      WHERE id = NEW.bank_account_id;
    END IF;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Trigger for expense changes
CREATE TRIGGER on_expense_change
  AFTER INSERT OR DELETE OR UPDATE ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_account_balance();
