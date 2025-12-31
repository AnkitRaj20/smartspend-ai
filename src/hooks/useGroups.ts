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
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  nickname: string | null;
  joined_at: string;
  profile?: {
    full_name: string | null;
    email: string | null;
  };
}

export interface GroupExpense {
  id: string;
  group_id: string;
  description: string;
  amount: number;
  paid_by: string;
  split_type: SplitType;
  date: string;
  created_by: string;
  created_at: string;
  payer_name?: string;
}

export interface GroupExpenseSplit {
  id: string;
  expense_id: string;
  user_id: string;
  amount: number;
  is_settled: boolean;
  settled_at: string | null;
}

export interface GroupBalance {
  user_id: string;
  balance: number;
}

export interface GroupSettlement {
  id: string;
  group_id: string;
  paid_by: string;
  paid_to: string;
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

// Fetch group members with profiles
export function useGroupMembers(groupId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group-members", groupId],
    queryFn: async () => {
      if (!groupId) return [];

      const { data, error } = await supabase
        .from("group_members")
        .select(`
          *,
          profile:profiles(full_name, email)
        `)
        .eq("group_id", groupId);

      if (error) throw error;
      
      return data.map((m: any) => ({
        ...m,
        profile: m.profile || { full_name: null, email: null }
      })) as GroupMember[];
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
          created_by: user.id,
        })
        .select()
        .single();

      if (groupError) throw groupError;

      // Add the creator as a member
      const { error: memberError } = await supabase.from("group_members").insert({
        group_id: group.id,
        user_id: user.id,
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

// Add member to group by email
export function useAddGroupMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, email }: { groupId: string; email: string }) => {
      // Find user by email in profiles
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (profileError) throw profileError;
      if (!profile) throw new Error("User not found with this email");

      // Add as member
      const { error } = await supabase.from("group_members").insert({
        group_id: groupId,
        user_id: profile.id,
      });

      if (error) {
        if (error.code === "23505") {
          throw new Error("User is already a member of this group");
        }
        throw error;
      }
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

// Add group expense
export function useAddGroupExpense() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      groupId: string;
      description: string;
      amount: number;
      paidBy: string;
      splitType: SplitType;
      date: string;
      splits: { userId: string; amount: number }[];
    }) => {
      if (!user) throw new Error("Not authenticated");

      // Create the expense
      const { data: expense, error: expenseError } = await supabase
        .from("group_expenses")
        .insert({
          group_id: data.groupId,
          description: data.description,
          amount: data.amount,
          paid_by: data.paidBy,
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
        user_id: s.userId,
        amount: s.amount,
      }));

      const { error: splitsError } = await supabase
        .from("group_expense_splits")
        .insert(splitsToInsert);

      if (splitsError) throw splitsError;

      return expense;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-expenses", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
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

// Record a settlement
export function useRecordSettlement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      groupId: string;
      paidTo: string;
      amount: number;
      note?: string;
      recordInPersonal?: boolean;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("group_settlements").insert({
        group_id: data.groupId,
        paid_by: user.id,
        paid_to: data.paidTo,
        amount: data.amount,
        note: data.note || null,
        record_in_personal: data.recordInPersonal || false,
      });

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-settlements", variables.groupId] });
      toast.success("Settlement recorded!");
    },
    onError: (error) => {
      toast.error("Failed to record settlement: " + error.message);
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
