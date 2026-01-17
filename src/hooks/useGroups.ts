import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export type SplitType = "equal" | "unequal" | "percentage";

export interface Group {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  is_archived: boolean;
  invite_code: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string | null;
  name: string | null;
  email: string | null;
  nickname: string | null;
  joined_at: string;
}

export interface GroupExpense {
  id: string;
  group_id: string;
  description: string;
  amount: number;
  paid_by_member_id: string;
  split_type: SplitType;
  date: string;
  created_by: string;
  created_at: string;
}

export interface GroupExpenseSplit {
  id: string;
  expense_id: string;
  member_id: string;
  amount: number;
  is_settled: boolean;
  settled_at: string | null;
}

export interface GroupBalance {
  member_id: string;
  user_id: string | null;
  name: string | null;
  email: string | null;
  balance: number;
}

export interface GroupSettlement {
  id: string;
  group_id: string;
  paid_by_member_id: string;
  paid_to_member_id: string;
  amount: number;
  note: string | null;
  record_in_personal: boolean;
  created_at: string;
}

// Fetch all groups for the current user
export function useGroups() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["groups", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("groups")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Group[];
    },
    enabled: !!user,
  });
}

// Fetch a single group with details
export function useGroup(groupId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group", groupId],
    queryFn: async () => {
      if (!groupId) return null;

      const { data, error } = await supabase
        .from("groups")
        .select("*")
        .eq("id", groupId)
        .maybeSingle();

      if (error) throw error;
      return data as Group | null;
    },
    enabled: !!user && !!groupId,
  });
}

// Fetch group members
export function useGroupMembers(groupId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group-members", groupId],
    queryFn: async () => {
      if (!groupId) return [];

      const { data, error } = await supabase
        .from("group_members")
        .select("*")
        .eq("group_id", groupId);

      if (error) throw error;
      
      return data as GroupMember[];
    },
    enabled: !!user && !!groupId,
  });
}

// Fetch group expenses
export function useGroupExpenses(groupId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group-expenses", groupId],
    queryFn: async () => {
      if (!groupId) return [];

      const { data, error } = await supabase
        .from("group_expenses")
        .select("*")
        .eq("group_id", groupId)
        .order("date", { ascending: false });

      if (error) throw error;
      return data as GroupExpense[];
    },
    enabled: !!user && !!groupId,
  });
}

// Fetch expense splits for an expense
export function useExpenseSplits(expenseId: string | undefined) {
  return useQuery({
    queryKey: ["expense-splits", expenseId],
    queryFn: async () => {
      if (!expenseId) return [];

      const { data, error } = await supabase
        .from("group_expense_splits")
        .select("*")
        .eq("expense_id", expenseId);

      if (error) throw error;
      return data as GroupExpenseSplit[];
    },
    enabled: !!expenseId,
  });
}

// Fetch group balances
export function useGroupBalances(groupId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group-balances", groupId],
    queryFn: async () => {
      if (!groupId) return [];

      const { data, error } = await supabase.rpc("get_group_balances", {
        _group_id: groupId,
      });

      if (error) throw error;
      return data as GroupBalance[];
    },
    enabled: !!user && !!groupId,
  });
}

// Fetch group settlements
export function useGroupSettlements(groupId: string | undefined) {
  return useQuery({
    queryKey: ["group-settlements", groupId],
    queryFn: async () => {
      if (!groupId) return [];

      const { data, error } = await supabase
        .from("group_settlements")
        .select("*")
        .eq("group_id", groupId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as GroupSettlement[];
    },
    enabled: !!groupId,
  });
}

// Create a new group
export function useCreateGroup() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      if (!user) throw new Error("Not authenticated");

      // Create the group
      const { data: group, error: groupError } = await supabase
        .from("groups")
        .insert({
          name: data.name,
          description: data.description || null,
          // created_by: user.id,
        })
        .select()
        .single();

      if (groupError) throw groupError;

      // Fetch user profile for name/email
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .maybeSingle();

      // Add the creator as a member with name/email
      const { error: memberError } = await supabase.from("group_members").insert({
        group_id: group.id,
        user_id: user.id,
        name: profile?.full_name || null,
        email: profile?.email || user.email || null,
      });

      if (memberError) throw memberError;

      return group;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group created successfully!");
    },
    onError: (error) => {
      toast.error("Failed to create group: " + error.message);
    },
  });
}

// Add member to group by name and email (no account required)
export function useAddGroupMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, name, email }: { groupId: string; name: string; email: string }) => {
      // Check if member with this email already exists in the group
      const { data: existing } = await supabase
        .from("group_members")
        .select("id")
        .eq("group_id", groupId)
        .eq("email", email)
        .maybeSingle();

      if (existing) {
        throw new Error("A member with this email is already in the group");
      }

      // Check if this email belongs to a registered user
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("email", email)
        .maybeSingle();

      // Add as member
      const { error } = await supabase.from("group_members").insert({
        group_id: groupId,
        user_id: profile?.id || null,
        name: name.trim(),
        email: email.trim().toLowerCase(),
      });

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-members", variables.groupId] });
      toast.success("Member added successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

// Remove member from group
export function useRemoveGroupMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, memberId }: { groupId: string; memberId: string }) => {
      const { error } = await supabase
        .from("group_members")
        .delete()
        .eq("id", memberId);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-members", variables.groupId] });
      toast.success("Member removed");
    },
    onError: (error) => {
      toast.error("Failed to remove member: " + error.message);
    },
  });
}

// Update group member
export function useUpdateGroupMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ memberId, groupId, name, nickname }: { memberId: string; groupId: string; name: string; nickname: string | null }) => {
      const { error } = await supabase
        .from("group_members")
        .update({ name, nickname })
        .eq("id", memberId);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-members", variables.groupId] });
      toast.success("Member updated");
    },
    onError: (error) => {
      toast.error("Failed to update member: " + error.message);
    },
  });
}

// Add group expense
export function useAddGroupExpense() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      groupId: string;
      description: string;
      amount: number;
      paidByMemberId: string;
      splitType: SplitType;
      date: string;
      splits: { memberId: string; amount: number }[];
      recordInPersonal?: boolean;
    }) => {
      if (!user) throw new Error("Not authenticated");

      // Create the expense
      const { data: expense, error: expenseError } = await supabase
        .from("group_expenses")
        .insert({
          group_id: data.groupId,
          description: data.description,
          amount: data.amount,
          paid_by_member_id: data.paidByMemberId,
          split_type: data.splitType,
          date: data.date,
          created_by: user.id,
        })
        .select()
        .single();

      if (expenseError) throw expenseError;

      // Create splits
      const splitsToInsert = data.splits.map((s) => ({
        expense_id: expense.id,
        member_id: s.memberId,
        amount: s.amount,
      }));

      const { error: splitsError } = await supabase
        .from("group_expense_splits")
        .insert(splitsToInsert);

      if (splitsError) throw splitsError;

      // Create personal expense if requested and user paid for it
      if (data.recordInPersonal) {
         const description = `${data.description} - (Group expense)`;
        // Find the member who paid to check if it's the current user
        const paidByMember = await supabase
          .from("group_members")
          .select("user_id")
          .eq("id", data.paidByMemberId)
          .maybeSingle();

        // Only create personal expense if the current user paid for it
        if (paidByMember?.data?.user_id === user.id) {
          const { error: expenseError } = await supabase.from("expenses").insert({
            user_id: user.id,
            amount: data.amount,
            description: description,
            date: data.date,
          });

          if (expenseError) {
            console.error("Failed to create personal expense:", expenseError);
            // Don't throw - group expense was recorded, just log the error
          }
        }
      }

      return expense;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-expenses", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      if (variables.recordInPersonal) {
        queryClient.invalidateQueries({ queryKey: ["expenses"] });
      }
      toast.success("Expense added!");
    },
    onError: (error) => {
      toast.error("Failed to add expense: " + error.message);
    },
  });
}

// Delete group expense
export function useDeleteGroupExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ expenseId, groupId }: { expenseId: string; groupId: string }) => {
      const { error } = await supabase
        .from("group_expenses")
        .delete()
        .eq("id", expenseId);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-expenses", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      toast.success("Expense deleted");
    },
    onError: (error) => {
      toast.error("Failed to delete expense: " + error.message);
    },
  });
}

// Update group expense
export function useUpdateGroupExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      expenseId: string;
      groupId: string;
      description: string;
      amount: number;
      paidByMemberId: string;
      splitType: SplitType;
      date: string;
      splits: { memberId: string; amount: number }[];
    }) => {
      // Update the expense
      const { error: expenseError } = await supabase
        .from("group_expenses")
        .update({
          description: data.description,
          amount: data.amount,
          paid_by_member_id: data.paidByMemberId,
          split_type: data.splitType,
          date: data.date,
        })
        .eq("id", data.expenseId);

      if (expenseError) throw expenseError;

      // Delete existing splits
      const { error: deleteError } = await supabase
        .from("group_expense_splits")
        .delete()
        .eq("expense_id", data.expenseId);

      if (deleteError) throw deleteError;

      // Create new splits
      const splitsToInsert = data.splits.map((s) => ({
        expense_id: data.expenseId,
        member_id: s.memberId,
        amount: s.amount,
      }));

      const { error: splitsError } = await supabase
        .from("group_expense_splits")
        .insert(splitsToInsert);

      if (splitsError) throw splitsError;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-expenses", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["expense-splits", variables.expenseId] });
      toast.success("Expense updated!");
    },
    onError: (error) => {
      toast.error("Failed to update expense: " + error.message);
    },
  });
}

// Record a settlement
export function useRecordSettlement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      groupId: string;
      paidByMemberId: string;
      paidToMemberId: string;
      amount: number;
      note?: string;
      recordInPersonal?: boolean;
      paidToMemberName?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("group_settlements").insert({
        group_id: data.groupId,
        paid_by_member_id: data.paidByMemberId,
        paid_to_member_id: data.paidToMemberId,
        amount: data.amount,
        note: data.note || null,
        record_in_personal: data.recordInPersonal || false,
      });

      if (error) throw error;

      // Create personal expense if requested
      if (data.recordInPersonal) {
        const description = `Settlement to ${data.paidToMemberName || 'group member'}${data.note ? ` - ${data.note}` : ''}`;
        const { error: expenseError } = await supabase.from("expenses").insert({
          user_id: user.id,
          amount: data.amount,
          description,
          date: new Date().toISOString().split('T')[0],
        });

        if (expenseError) {
          console.error("Failed to create personal expense:", expenseError);
          // Don't throw - settlement was recorded, just log the error
        }
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-settlements", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Settlement recorded!");
    },
    onError: (error) => {
      toast.error("Failed to record settlement: " + error.message);
    },
  });
}

// Delete a settlement (undo)
export function useDeleteSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ settlementId, groupId }: { settlementId: string; groupId: string }) => {
      const { error } = await supabase
        .from("group_settlements")
        .delete()
        .eq("id", settlementId);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-settlements", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      toast.success("Settlement undone");
    },
    onError: (error) => {
      toast.error("Failed to undo settlement: " + error.message);
    },
  });
}

// Join a group by invite code
export function useJoinGroupByCode() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteCode: string) => {
      if (!user) throw new Error("Not authenticated");

      // Find the group by invite code using security definer function
      const { data: groups, error: groupError } = await supabase
        .rpc("get_group_by_invite_code", { _invite_code: inviteCode });

      if (groupError) throw groupError;
      if (!groups || groups.length === 0) throw new Error("Invalid invite code");
      
      const group = groups[0];

      // Check if already a member by user_id
      const { data: isMember, error: checkError } = await supabase
        .rpc("check_group_membership", { _group_id: group.id, _user_id: user.id });

      if (checkError) throw checkError;
      if (isMember) throw new Error("You are already a member of this group");

      // Fetch user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .maybeSingle();

      const userEmail = (profile?.email || user.email || "").toLowerCase();

      // Check if member with same email already exists (added manually) - link instead of duplicate
      const { data: existingByEmail, error: emailCheckError } = await supabase
        .rpc("check_group_membership_by_email", { _group_id: group.id, _email: userEmail });

      if (emailCheckError) {
        console.error("Email check error:", emailCheckError);
      }

      const existingMember = existingByEmail?.[0];

      if (existingMember?.member_id) {
        // Update existing member record to link with this user
        const { error: updateError } = await supabase
          .from("group_members")
          .update({ 
            user_id: user.id,
            name: profile?.full_name || existingMember.name,
          })
          .eq("id", existingMember.member_id);

        if (updateError) throw updateError;
      } else {
        // Add user as new member
        const { error: memberError } = await supabase.from("group_members").insert({
          group_id: group.id,
          user_id: user.id,
          name: profile?.full_name || null,
          email: userEmail,
        });

        if (memberError) throw memberError;
      }

      return group;
    },
    onSuccess: (group) => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success(`Joined "${group.name}" successfully!`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

// Delete a group
export function useDeleteGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      const { error } = await supabase.from("groups").delete().eq("id", groupId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group deleted");
    },
    onError: (error) => {
      toast.error("Failed to delete group: " + error.message);
    },
  });
}

// Archive a group
export function useArchiveGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      const { error } = await supabase
        .from("groups")
        .update({ is_archived: true })
        .eq("id", groupId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group archived");
    },
    onError: (error) => {
      toast.error("Failed to archive group: " + error.message);
    },
  });
}

// Unarchive a group
export function useUnarchiveGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      const { error } = await supabase
        .from("groups")
        .update({ is_archived: false })
        .eq("id", groupId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group restored");
    },
    onError: (error) => {
      toast.error("Failed to restore group: " + error.message);
    },
  });
}

// Helper function to get member display name
export function getMemberDisplayName(member: GroupMember | GroupBalance): string {
  if ('nickname' in member && member.nickname) return member.nickname;
  if (member.name) return member.name;
  if (member.email) return member.email;
  return "Unknown";
}
