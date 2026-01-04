-- Fix the groups SELECT policy - the function parameter order is (user_id, group_id)
DROP POLICY IF EXISTS "Group members can view their groups" ON public.groups;

CREATE POLICY "Group members can view their groups" 
ON public.groups 
FOR SELECT 
USING (public.is_group_member(auth.uid(), id));