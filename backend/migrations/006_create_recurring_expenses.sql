-- Create recurring expenses table
CREATE TABLE IF NOT EXISTS recurring_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  bank_account_id UUID REFERENCES bank_accounts(id) ON DELETE SET NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'weekdays_5', 'weekdays_6')),
  type TEXT DEFAULT 'expense' CHECK (type IN ('expense', 'income')),
  next_due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recurring_expenses_user_id ON recurring_expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_recurring_expenses_next_due_date ON recurring_expenses(next_due_date);

-- Function to process recurring expenses (create actual expenses from due recurring items)
CREATE OR REPLACE FUNCTION process_recurring_expenses()
RETURNS INTEGER AS $$
DECLARE
  rec RECORD;
  created_count INTEGER := 0;
BEGIN
  FOR rec IN 
    SELECT * FROM recurring_expenses 
    WHERE is_active = true AND next_due_date <= CURRENT_DATE
  LOOP
    -- Create expense from recurring item
    INSERT INTO expenses (user_id, amount, description, category_id, bank_account_id, date, is_recurring)
    VALUES (rec.user_id, rec.amount, rec.description, rec.category_id, rec.bank_account_id, rec.next_due_date, true);
    
    -- Update next due date based on frequency
    UPDATE recurring_expenses 
    SET next_due_date = 
      CASE rec.frequency
        WHEN 'daily' THEN rec.next_due_date + INTERVAL '1 day'
        WHEN 'weekly' THEN rec.next_due_date + INTERVAL '1 week'
        WHEN 'monthly' THEN rec.next_due_date + INTERVAL '1 month'
        WHEN 'weekdays_5' THEN rec.next_due_date + INTERVAL '1 day'
        WHEN 'weekdays_6' THEN rec.next_due_date + INTERVAL '1 day'
      END
    WHERE id = rec.id;
    
    created_count := created_count + 1;
  END LOOP;
  
  RETURN created_count;
END;
$$ LANGUAGE plpgsql;
