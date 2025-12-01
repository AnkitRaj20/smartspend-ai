-- Create recurring expenses table
CREATE TABLE public.recurring_expenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  amount NUMERIC NOT NULL,
  description TEXT,
  category_id UUID REFERENCES public.categories(id),
  bank_account_id UUID REFERENCES public.bank_accounts(id),
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  next_due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.recurring_expenses ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "Users can manage own recurring expenses"
ON public.recurring_expenses
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create function to process recurring expenses
CREATE OR REPLACE FUNCTION public.process_recurring_expenses()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec RECORD;
  created_count INTEGER := 0;
BEGIN
  FOR rec IN 
    SELECT * FROM recurring_expenses 
    WHERE is_active = true AND next_due_date <= CURRENT_DATE
  LOOP
    -- Create expense
    INSERT INTO expenses (user_id, amount, description, category_id, bank_account_id, date, is_recurring)
    VALUES (rec.user_id, rec.amount, rec.description, rec.category_id, rec.bank_account_id, rec.next_due_date, true);
    
    -- Update next due date
    UPDATE recurring_expenses SET next_due_date = 
      CASE rec.frequency
        WHEN 'daily' THEN rec.next_due_date + INTERVAL '1 day'
        WHEN 'weekly' THEN rec.next_due_date + INTERVAL '1 week'
        WHEN 'monthly' THEN rec.next_due_date + INTERVAL '1 month'
      END
    WHERE id = rec.id;
    
    created_count := created_count + 1;
  END LOOP;
  
  RETURN created_count;
END;
$$;