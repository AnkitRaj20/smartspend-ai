-- Add type field to expenses table to support income
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'expense' CHECK (type IN ('expense', 'income'));

-- Update the trigger function to handle income (add) vs expense (deduct)
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- For income: add to balance, for expense: deduct from balance
    IF NEW.type = 'income' THEN
      UPDATE bank_accounts
      SET current_balance = current_balance + NEW.amount
      WHERE id = NEW.bank_account_id;
    ELSE
      UPDATE bank_accounts
      SET current_balance = current_balance - NEW.amount
      WHERE id = NEW.bank_account_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- Reverse the operation: for income subtract, for expense add back
    IF OLD.type = 'income' THEN
      UPDATE bank_accounts
      SET current_balance = current_balance - OLD.amount
      WHERE id = OLD.bank_account_id;
    ELSE
      UPDATE bank_accounts
      SET current_balance = current_balance + OLD.amount
      WHERE id = OLD.bank_account_id;
    END IF;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Handle account or amount changes
    IF OLD.bank_account_id IS NOT NULL THEN
      -- Reverse old transaction
      IF OLD.type = 'income' THEN
        UPDATE bank_accounts
        SET current_balance = current_balance - OLD.amount
        WHERE id = OLD.bank_account_id;
      ELSE
        UPDATE bank_accounts
        SET current_balance = current_balance + OLD.amount
        WHERE id = OLD.bank_account_id;
      END IF;
    END IF;
    
    IF NEW.bank_account_id IS NOT NULL THEN
      -- Apply new transaction
      IF NEW.type = 'income' THEN
        UPDATE bank_accounts
        SET current_balance = current_balance + NEW.amount
        WHERE id = NEW.bank_account_id;
      ELSE
        UPDATE bank_accounts
        SET current_balance = current_balance - NEW.amount
        WHERE id = NEW.bank_account_id;
      END IF;
    END IF;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Update process_recurring_expenses to pass the type field
CREATE OR REPLACE FUNCTION process_recurring_expenses()
RETURNS INTEGER AS $$
DECLARE
  rec RECORD;
  created_count INTEGER := 0;
  current_due_date DATE;
  max_iterations INTEGER := 1000;
  iteration_count INTEGER;
BEGIN
  FOR rec IN 
    SELECT * FROM recurring_expenses 
    WHERE is_active = true AND next_due_date <= CURRENT_DATE
  LOOP
    current_due_date := rec.next_due_date;
    iteration_count := 0;
    
    WHILE current_due_date <= CURRENT_DATE AND iteration_count < max_iterations LOOP
      -- Create expense/income from recurring item with type field
      INSERT INTO expenses (user_id, amount, description, category_id, bank_account_id, date, is_recurring, type)
      VALUES (rec.user_id, rec.amount, rec.description, rec.category_id, rec.bank_account_id, current_due_date, true, rec.type);
      
      created_count := created_count + 1;
      iteration_count := iteration_count + 1;
      
      current_due_date := 
        CASE rec.frequency
          WHEN 'daily' THEN current_due_date + INTERVAL '1 day'
          WHEN 'weekly' THEN current_due_date + INTERVAL '1 week'
          WHEN 'monthly' THEN current_due_date + INTERVAL '1 month'
          WHEN 'weekdays_5' THEN 
            CASE EXTRACT(DOW FROM current_due_date)
              WHEN 5 THEN current_due_date + INTERVAL '3 days'
              ELSE current_due_date + INTERVAL '1 day'
            END
          WHEN 'weekdays_6' THEN 
            CASE EXTRACT(DOW FROM current_due_date)
              WHEN 6 THEN current_due_date + INTERVAL '2 days'
              ELSE current_due_date + INTERVAL '1 day'
            END
        END;
    END LOOP;
    
    UPDATE recurring_expenses 
    SET next_due_date = current_due_date
    WHERE id = rec.id;
    
  END LOOP;
  
  RETURN created_count;
END;
$$ LANGUAGE plpgsql;
