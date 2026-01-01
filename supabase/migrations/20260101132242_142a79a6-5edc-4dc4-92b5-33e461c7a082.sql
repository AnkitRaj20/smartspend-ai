-- Rename columns to use member_id references
ALTER TABLE public.group_expense_splits
RENAME COLUMN user_id TO member_id;

ALTER TABLE public.group_expenses
RENAME COLUMN paid_by TO paid_by_member_id;

ALTER TABLE public.group_settlements
RENAME COLUMN paid_by TO paid_by_member_id;

ALTER TABLE public.group_settlements
RENAME COLUMN paid_to TO paid_to_member_id;

-- Drop and recreate get_group_balances function with new return type
DROP FUNCTION IF EXISTS public.get_group_balances(uuid);

CREATE FUNCTION public.get_group_balances(_group_id uuid)
RETURNS TABLE(member_id uuid, user_id uuid, name text, email text, balance numeric)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH expense_paid AS (
    SELECT paid_by_member_id as mid, COALESCE(SUM(amount), 0) as paid
    FROM public.group_expenses
    WHERE group_id = _group_id
    GROUP BY paid_by_member_id
  ),
  expense_owed AS (
    SELECT ges.member_id as mid, COALESCE(SUM(ges.amount), 0) as owed
    FROM public.group_expense_splits ges
    JOIN public.group_expenses ge ON ge.id = ges.expense_id
    WHERE ge.group_id = _group_id
    GROUP BY ges.member_id
  ),
  settlements_paid AS (
    SELECT paid_by_member_id as mid, COALESCE(SUM(amount), 0) as settled_paid
    FROM public.group_settlements
    WHERE group_id = _group_id
    GROUP BY paid_by_member_id
  ),
  settlements_received AS (
    SELECT paid_to_member_id as mid, COALESCE(SUM(amount), 0) as settled_received
    FROM public.group_settlements
    WHERE group_id = _group_id
    GROUP BY paid_to_member_id
  )
  SELECT 
    gm.id as member_id,
    gm.user_id,
    gm.name,
    gm.email,
    COALESCE(ep.paid, 0) - COALESCE(eo.owed, 0) + COALESCE(sp.settled_paid, 0) - COALESCE(sr.settled_received, 0) as balance
  FROM public.group_members gm
  LEFT JOIN expense_paid ep ON ep.mid = gm.id
  LEFT JOIN expense_owed eo ON eo.mid = gm.id
  LEFT JOIN settlements_paid sp ON sp.mid = gm.id
  LEFT JOIN settlements_received sr ON sr.mid = gm.id
  WHERE gm.group_id = _group_id
$$;

-- Update RLS policies for group_expense_splits
DROP POLICY IF EXISTS "Users can view their splits" ON public.group_expense_splits;
DROP POLICY IF EXISTS "Expense creators can manage splits" ON public.group_expense_splits;
DROP POLICY IF EXISTS "Expense creators can update splits" ON public.group_expense_splits;
DROP POLICY IF EXISTS "Expense creators can delete splits" ON public.group_expense_splits;

CREATE POLICY "Group members can view splits" 
ON public.group_expense_splits 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM group_expenses ge 
    WHERE ge.id = group_expense_splits.expense_id 
    AND is_group_member(auth.uid(), ge.group_id)
  )
);

CREATE POLICY "Expense creators can manage splits" 
ON public.group_expense_splits 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM group_expenses ge 
    WHERE ge.id = group_expense_splits.expense_id 
    AND ge.created_by = auth.uid()
  )
);

CREATE POLICY "Expense creators can update splits" 
ON public.group_expense_splits 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM group_expenses ge 
    WHERE ge.id = group_expense_splits.expense_id 
    AND ge.created_by = auth.uid()
  )
);

CREATE POLICY "Expense creators can delete splits" 
ON public.group_expense_splits 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM group_expenses ge 
    WHERE ge.id = group_expense_splits.expense_id 
    AND ge.created_by = auth.uid()
  )
);

-- Update group_expenses RLS policies
DROP POLICY IF EXISTS "Group members can add expenses" ON public.group_expenses;

CREATE POLICY "Group members can add expenses" 
ON public.group_expenses 
FOR INSERT 
WITH CHECK (is_group_member(auth.uid(), group_id) AND auth.uid() = created_by);

-- Update group_settlements RLS policies
DROP POLICY IF EXISTS "Users can create settlements they paid" ON public.group_settlements;
DROP POLICY IF EXISTS "Settlement creators can delete" ON public.group_settlements;

CREATE POLICY "Group members can create settlements" 
ON public.group_settlements 
FOR INSERT 
WITH CHECK (is_group_member(auth.uid(), group_id));

CREATE POLICY "Group members can delete settlements" 
ON public.group_settlements 
FOR DELETE 
USING (is_group_member(auth.uid(), group_id));