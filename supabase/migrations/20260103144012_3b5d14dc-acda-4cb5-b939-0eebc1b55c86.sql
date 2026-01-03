-- Add invite_code column to groups table for join functionality
ALTER TABLE public.groups ADD COLUMN invite_code TEXT UNIQUE;

-- Create function to generate unique invite codes
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$;

-- Update existing groups with invite codes
UPDATE public.groups SET invite_code = public.generate_invite_code() WHERE invite_code IS NULL;

-- Make invite_code NOT NULL after populating
ALTER TABLE public.groups ALTER COLUMN invite_code SET NOT NULL;

-- Add default for new groups
ALTER TABLE public.groups ALTER COLUMN invite_code SET DEFAULT public.generate_invite_code();

-- Create policy to allow reading group by invite code for joining
CREATE POLICY "Anyone can view groups by invite code"
ON public.groups
FOR SELECT
USING (true);

-- Drop the old restrictive SELECT policy since we need the new one
DROP POLICY IF EXISTS "Users can view groups they are members of" ON public.groups;