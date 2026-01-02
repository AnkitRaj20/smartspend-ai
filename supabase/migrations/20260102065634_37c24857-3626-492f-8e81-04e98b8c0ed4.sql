-- Fix group expense splits to reference group_members (not auth.users)
ALTER TABLE public.group_expense_splits
  DROP CONSTRAINT IF EXISTS group_expense_splits_user_id_fkey;

ALTER TABLE public.group_expense_splits
  DROP CONSTRAINT IF EXISTS group_expense_splits_member_id_fkey;

ALTER TABLE public.group_expense_splits
  ADD CONSTRAINT group_expense_splits_member_id_fkey
  FOREIGN KEY (member_id) REFERENCES public.group_members(id) ON DELETE CASCADE;

-- Fix settlements to reference group_members (not auth.users)
ALTER TABLE public.group_settlements
  DROP CONSTRAINT IF EXISTS group_settlements_paid_by_fkey;

ALTER TABLE public.group_settlements
  DROP CONSTRAINT IF EXISTS group_settlements_paid_to_fkey;

ALTER TABLE public.group_settlements
  DROP CONSTRAINT IF EXISTS group_settlements_paid_by_member_id_fkey;

ALTER TABLE public.group_settlements
  DROP CONSTRAINT IF EXISTS group_settlements_paid_to_member_id_fkey;

ALTER TABLE public.group_settlements
  ADD CONSTRAINT group_settlements_paid_by_member_id_fkey
  FOREIGN KEY (paid_by_member_id) REFERENCES public.group_members(id) ON DELETE CASCADE;

ALTER TABLE public.group_settlements
  ADD CONSTRAINT group_settlements_paid_to_member_id_fkey
  FOREIGN KEY (paid_to_member_id) REFERENCES public.group_members(id) ON DELETE CASCADE;
