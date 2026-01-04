-- Fix groups RLS: Only show groups where user is a member
DROP POLICY IF EXISTS "Anyone can view groups by invite code" ON public.groups;

-- Policy to allow members to view their groups
CREATE POLICY "Group members can view their groups" 
ON public.groups 
FOR SELECT 
USING (public.is_group_member(auth.uid(), id));

-- Separate policy for viewing groups by invite code (for joining)
-- This uses a security definer function instead
CREATE OR REPLACE FUNCTION public.get_group_by_invite_code(_invite_code text)
RETURNS TABLE(id uuid, name text) 
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, name
  FROM public.groups
  WHERE invite_code = upper(_invite_code)
  AND is_archived = false
$$;

-- Fix group_members INSERT policy: Allow users to add themselves via invite code
DROP POLICY IF EXISTS "Group members can add new members" ON public.group_members;

-- Allow existing members to add others
CREATE POLICY "Group members can add other members" 
ON public.group_members 
FOR INSERT 
WITH CHECK (
  public.is_group_member(auth.uid(), group_id) 
  OR (EXISTS (SELECT 1 FROM public.groups WHERE id = group_id AND created_by = auth.uid()))
);

-- Allow users to add themselves (for joining via code)
CREATE POLICY "Users can add themselves to groups" 
ON public.group_members 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create function to check if user is already a member (for join validation)
CREATE OR REPLACE FUNCTION public.check_group_membership(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.group_members
    WHERE group_id = _group_id
      AND user_id = _user_id
  )
$$;