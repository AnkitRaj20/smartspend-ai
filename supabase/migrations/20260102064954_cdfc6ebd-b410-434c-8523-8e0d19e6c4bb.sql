-- Drop the old foreign key constraint that's causing the issue
ALTER TABLE public.group_expenses DROP CONSTRAINT IF EXISTS group_expenses_paid_by_fkey;

-- Also drop any constraint on paid_by_member_id if it exists and references wrong table
ALTER TABLE public.group_expenses DROP CONSTRAINT IF EXISTS group_expenses_paid_by_member_id_fkey;

-- Add the correct foreign key constraint to reference group_members
ALTER TABLE public.group_expenses 
ADD CONSTRAINT group_expenses_paid_by_member_id_fkey 
FOREIGN KEY (paid_by_member_id) REFERENCES public.group_members(id) ON DELETE CASCADE;