-- Add type column to recurring_expenses for expense vs income
ALTER TABLE public.recurring_expenses ADD COLUMN IF NOT EXISTS type text NOT NULL DEFAULT 'expense';

-- Update the process_recurring_expenses function to handle new frequencies and types
CREATE OR REPLACE FUNCTION public.process_recurring_expenses()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  rec RECORD;
  created_count INTEGER := 0;
  current_dow INTEGER;
BEGIN
  -- Get current day of week (0=Sunday, 1=Monday, ..., 6=Saturday)
  current_dow := EXTRACT(DOW FROM CURRENT_DATE);
  
  FOR rec IN 
    SELECT * FROM recurring_expenses 
    WHERE is_active = true AND next_due_date <= CURRENT_DATE
  LOOP
    -- Check if we should process based on frequency
    -- For weekdays_5: skip Saturday (6) and Sunday (0)
    -- For weekdays_6: skip Sunday (0) only
    IF rec.frequency = 'weekdays_5' AND (current_dow = 0 OR current_dow = 6) THEN
      CONTINUE;
    END IF;
    
    IF rec.frequency = 'weekdays_6' AND current_dow = 0 THEN
      CONTINUE;
    END IF;
    
    -- Handle expense (deduct from account) or income (add to account)
    IF rec.type = 'expense' THEN
      -- Create expense record
      INSERT INTO expenses (user_id, amount, description, category_id, bank_account_id, date, is_recurring)
      VALUES (rec.user_id, rec.amount, rec.description, rec.category_id, rec.bank_account_id, rec.next_due_date, true);
    ELSE
      -- For income, add to bank account balance directly
      IF rec.bank_account_id IS NOT NULL THEN
        UPDATE bank_accounts 
        SET current_balance = current_balance + rec.amount
        WHERE id = rec.bank_account_id;
      END IF;
    END IF;
    
    -- Update next due date based on frequency
    UPDATE recurring_expenses SET next_due_date = 
      CASE rec.frequency
        WHEN 'daily' THEN rec.next_due_date + INTERVAL '1 day'
        WHEN 'weekly' THEN rec.next_due_date + INTERVAL '1 week'
        WHEN 'monthly' THEN rec.next_due_date + INTERVAL '1 month'
        WHEN 'weekdays_5' THEN 
          CASE EXTRACT(DOW FROM rec.next_due_date)
            WHEN 5 THEN rec.next_due_date + INTERVAL '3 days' -- Friday -> Monday
            WHEN 6 THEN rec.next_due_date + INTERVAL '2 days' -- Saturday -> Monday
            ELSE rec.next_due_date + INTERVAL '1 day'
          END
        WHEN 'weekdays_6' THEN 
          CASE EXTRACT(DOW FROM rec.next_due_date)
            WHEN 6 THEN rec.next_due_date + INTERVAL '2 days' -- Saturday -> Monday
            WHEN 0 THEN rec.next_due_date + INTERVAL '1 day' -- Sunday -> Monday
            ELSE rec.next_due_date + INTERVAL '1 day'
          END
      END
    WHERE id = rec.id;
    
    created_count := created_count + 1;
  END LOOP;
  
  RETURN created_count;
END;
$function$;