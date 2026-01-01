-- Add name and email columns to group_members for non-registered users
ALTER TABLE public.group_members 
ADD COLUMN IF NOT EXISTS name text,
ADD COLUMN IF NOT EXISTS email text;

-- Make user_id nullable since members don't need to be registered
ALTER TABLE public.group_members 
ALTER COLUMN user_id DROP NOT NULL;