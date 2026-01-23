-- Fix process_recurring_expenses function to create ALL overdue transactions at once
-- instead of creating only one transaction per hour

CREATE OR REPLACE FUNCTION process_recurring_expenses()
RETURNS INTEGER AS $$
DECLARE
  rec RECORD;
  created_count INTEGER := 0;
  current_due_date DATE;
  max_iterations INTEGER := 1000; -- Safety limit to prevent infinite loops
  iteration_count INTEGER;
BEGIN
  FOR rec IN 
    SELECT * FROM recurring_expenses 
    WHERE is_active = true AND next_due_date <= CURRENT_DATE
  LOOP
    current_due_date := rec.next_due_date;
    iteration_count := 0;
    
    -- Create all missed transactions until we catch up to current date
    WHILE current_due_date <= CURRENT_DATE AND iteration_count < max_iterations LOOP
      -- Create expense from recurring item
      INSERT INTO expenses (user_id, amount, description, category_id, bank_account_id, date, is_recurring)
      VALUES (rec.user_id, rec.amount, rec.description, rec.category_id, rec.bank_account_id, current_due_date, true);
      
      created_count := created_count + 1;
      iteration_count := iteration_count + 1;
      
      -- Calculate next due date based on frequency
      current_due_date := 
        CASE rec.frequency
          WHEN 'daily' THEN current_due_date + INTERVAL '1 day'
          WHEN 'weekly' THEN current_due_date + INTERVAL '1 week'
          WHEN 'monthly' THEN current_due_date + INTERVAL '1 month'
          WHEN 'weekdays_5' THEN 
            -- Skip weekends for 5-day workweek
            CASE EXTRACT(DOW FROM current_due_date)
              WHEN 5 THEN current_due_date + INTERVAL '3 days' -- Friday -> Monday
              ELSE current_due_date + INTERVAL '1 day'
            END
          WHEN 'weekdays_6' THEN 
            -- Skip Sundays for 6-day workweek
            CASE EXTRACT(DOW FROM current_due_date)
              WHEN 6 THEN current_due_date + INTERVAL '2 days' -- Saturday -> Monday
              ELSE current_due_date + INTERVAL '1 day'
            END
        END;
    END LOOP;
    
    -- Update the recurring expense with the new next_due_date
    UPDATE recurring_expenses 
    SET next_due_date = current_due_date
    WHERE id = rec.id;
    
  END LOOP;
  
  RETURN created_count;
END;
$$ LANGUAGE plpgsql;
