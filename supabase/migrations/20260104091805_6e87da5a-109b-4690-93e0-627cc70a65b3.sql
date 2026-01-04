-- Allow group creators to update any member in their groups
DROP POLICY IF EXISTS "Group members can update their own membership" ON public.group_members;

CREATE POLICY "Group members can update memberships" 
ON public.group_members 
FOR UPDATE 
USING (
  auth.uid() = user_id 
  OR EXISTS (SELECT 1 FROM public.groups WHERE id = group_id AND created_by = auth.uid())
);