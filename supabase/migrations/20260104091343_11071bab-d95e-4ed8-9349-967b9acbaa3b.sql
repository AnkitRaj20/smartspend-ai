-- Create function to check if a member with email exists in group
CREATE OR REPLACE FUNCTION public.check_group_membership_by_email(_group_id uuid, _email text)
RETURNS TABLE(member_id uuid, name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id as member_id, name
  FROM public.group_members
  WHERE group_id = _group_id
    AND lower(email) = lower(_email)
    AND user_id IS NULL
  LIMIT 1
$$;