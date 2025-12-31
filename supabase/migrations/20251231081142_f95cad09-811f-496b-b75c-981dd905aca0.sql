-- Create the update_updated_at_column function if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create split type enum (drop first if exists from failed migration)
DO $$ BEGIN
  CREATE TYPE public.split_type AS ENUM ('equal', 'unequal', 'percentage');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Groups table
CREATE TABLE public.groups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Group members table
CREATE TABLE public.group_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname TEXT,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Group expenses table
CREATE TABLE public.group_expenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  paid_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  split_type public.split_type NOT NULL DEFAULT 'equal',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Group expense splits table (who owes what)
CREATE TABLE public.group_expense_splits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  expense_id UUID NOT NULL REFERENCES public.group_expenses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  is_settled BOOLEAN NOT NULL DEFAULT false,
  settled_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(expense_id, user_id)
);

-- Group settlements table
CREATE TABLE public.group_settlements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  paid_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  paid_to UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  note TEXT,
  record_in_personal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_settlements ENABLE ROW LEVEL SECURITY;

-- Security definer function to check group membership
CREATE OR REPLACE FUNCTION public.is_group_member(_user_id UUID, _group_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.group_members
    WHERE user_id = _user_id
      AND group_id = _group_id
  )
$$;

-- Groups policies
CREATE POLICY "Users can view groups they are members of"
ON public.groups FOR SELECT
USING (public.is_group_member(auth.uid(), id) OR created_by = auth.uid());

CREATE POLICY "Authenticated users can create groups"
ON public.groups FOR INSERT
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Group creators can update their groups"
ON public.groups FOR UPDATE
USING (auth.uid() = created_by);

CREATE POLICY "Group creators can delete their groups"
ON public.groups FOR DELETE
USING (auth.uid() = created_by);

-- Group members policies
CREATE POLICY "Group members can view other members"
ON public.group_members FOR SELECT
USING (public.is_group_member(auth.uid(), group_id));

CREATE POLICY "Group members can add new members"
ON public.group_members FOR INSERT
WITH CHECK (public.is_group_member(auth.uid(), group_id) OR 
  EXISTS (SELECT 1 FROM public.groups WHERE id = group_id AND created_by = auth.uid()));

CREATE POLICY "Group members can update their own membership"
ON public.group_members FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Group creators can remove members"
ON public.group_members FOR DELETE
USING (EXISTS (SELECT 1 FROM public.groups WHERE id = group_id AND created_by = auth.uid()) OR auth.uid() = user_id);

-- Group expenses policies
CREATE POLICY "Group members can view group expenses"
ON public.group_expenses FOR SELECT
USING (public.is_group_member(auth.uid(), group_id));

CREATE POLICY "Group members can add expenses"
ON public.group_expenses FOR INSERT
WITH CHECK (public.is_group_member(auth.uid(), group_id) AND auth.uid() = created_by);

CREATE POLICY "Expense creators can update their expenses"
ON public.group_expenses FOR UPDATE
USING (auth.uid() = created_by);

CREATE POLICY "Expense creators can delete their expenses"
ON public.group_expenses FOR DELETE
USING (auth.uid() = created_by);

-- Group expense splits policies
CREATE POLICY "Users can view their splits"
ON public.group_expense_splits FOR SELECT
USING (auth.uid() = user_id OR EXISTS (
  SELECT 1 FROM public.group_expenses ge 
  WHERE ge.id = expense_id AND public.is_group_member(auth.uid(), ge.group_id)
));

CREATE POLICY "Expense creators can manage splits"
ON public.group_expense_splits FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.group_expenses ge 
  WHERE ge.id = expense_id AND ge.created_by = auth.uid()
));

CREATE POLICY "Expense creators can update splits"
ON public.group_expense_splits FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.group_expenses ge 
  WHERE ge.id = expense_id AND ge.created_by = auth.uid()
) OR auth.uid() = user_id);

CREATE POLICY "Expense creators can delete splits"
ON public.group_expense_splits FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.group_expenses ge 
  WHERE ge.id = expense_id AND ge.created_by = auth.uid()
));

-- Group settlements policies
CREATE POLICY "Group members can view settlements"
ON public.group_settlements FOR SELECT
USING (public.is_group_member(auth.uid(), group_id));

CREATE POLICY "Users can create settlements they paid"
ON public.group_settlements FOR INSERT
WITH CHECK (auth.uid() = paid_by AND public.is_group_member(auth.uid(), group_id));

CREATE POLICY "Settlement creators can delete"
ON public.group_settlements FOR DELETE
USING (auth.uid() = paid_by);

-- Trigger for updated_at on groups
CREATE TRIGGER update_groups_updated_at
BEFORE UPDATE ON public.groups
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to calculate simplified balances in a group
CREATE OR REPLACE FUNCTION public.get_group_balances(_group_id UUID)
RETURNS TABLE (
  user_id UUID,
  balance NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH expense_paid AS (
    SELECT paid_by as uid, COALESCE(SUM(amount), 0) as paid
    FROM public.group_expenses
    WHERE group_id = _group_id
    GROUP BY paid_by
  ),
  expense_owed AS (
    SELECT ges.user_id as uid, COALESCE(SUM(ges.amount), 0) as owed
    FROM public.group_expense_splits ges
    JOIN public.group_expenses ge ON ge.id = ges.expense_id
    WHERE ge.group_id = _group_id
    GROUP BY ges.user_id
  ),
  settlements_paid AS (
    SELECT paid_by as uid, COALESCE(SUM(amount), 0) as settled_paid
    FROM public.group_settlements
    WHERE group_id = _group_id
    GROUP BY paid_by
  ),
  settlements_received AS (
    SELECT paid_to as uid, COALESCE(SUM(amount), 0) as settled_received
    FROM public.group_settlements
    WHERE group_id = _group_id
    GROUP BY paid_to
  )
  SELECT 
    gm.user_id,
    COALESCE(ep.paid, 0) - COALESCE(eo.owed, 0) + COALESCE(sp.settled_paid, 0) - COALESCE(sr.settled_received, 0) as balance
  FROM public.group_members gm
  LEFT JOIN expense_paid ep ON ep.uid = gm.user_id
  LEFT JOIN expense_owed eo ON eo.uid = gm.user_id
  LEFT JOIN settlements_paid sp ON sp.uid = gm.user_id
  LEFT JOIN settlements_received sr ON sr.uid = gm.user_id
  WHERE gm.group_id = _group_id
$$;