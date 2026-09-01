import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import apiClient from "@/services/api";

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
  receipt_details?: any;
  category_id?: string;
  category_name?: string;
  category_icon?: string;
  category_color?: string;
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
      const response = await apiClient.get("/groups");
      return response.data.data as Group[];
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
      const response = await apiClient.get(`/groups/${groupId}`);
      return response.data.data as Group;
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
      const response = await apiClient.get(`/groups/${groupId}/members`);
      return response.data.data as GroupMember[];
    },
    enabled: !!user && !!groupId,
  });
}

// Pagination metadata interface
export interface PaginationMetadata {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  itemsPerPage: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMetadata;
}

// Fetch group expenses with pagination
export function useGroupExpenses(groupId: string | undefined, page: number = 1, limit: number = 10) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group-expenses", groupId, page, limit],
    queryFn: async () => {
      if (!groupId) return { data: [], pagination: { totalItems: 0, totalPages: 0, currentPage: 1, itemsPerPage: limit } };
      const response = await apiClient.get(`/groups/${groupId}/expenses?page=${page}&limit=${limit}`);
      return {
        data: response.data.data as GroupExpense[],
        pagination: response.data.pagination as PaginationMetadata
      };
    },
    enabled: !!user && !!groupId,
  });
}

// Fetch ALL group expenses (for analytics)
export function useAllGroupExpenses(groupId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group-expenses-all", groupId],
    queryFn: async () => {
      if (!groupId) return [];
      // Fetch with a very high limit to get all expenses
      const response = await apiClient.get(`/groups/${groupId}/expenses?limit=10000`);
      return response.data.data as GroupExpense[];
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
      // Note: You may need to add this endpoint to your backend
      const response = await apiClient.get(`/groups/expenses/${expenseId}/splits`);
      return response.data.data as GroupExpenseSplit[];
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
      const response = await apiClient.get(`/groups/${groupId}/balances`);
      return response.data.data as GroupBalance[];
    },
    enabled: !!user && !!groupId,
  });
}

// Fetch group settlements with pagination
export function useGroupSettlements(groupId: string | undefined, page: number = 1, limit: number = 10) {
  return useQuery({
    queryKey: ["group-settlements", groupId, page, limit],
    queryFn: async () => {
      if (!groupId) return { data: [], pagination: { totalItems: 0, totalPages: 0, currentPage: 1, itemsPerPage: limit } };
      const response = await apiClient.get(`/groups/${groupId}/settlements?page=${page}&limit=${limit}`);
      return {
        data: response.data.data as GroupSettlement[],
        pagination: response.data.pagination as PaginationMetadata
      };
    },
    enabled: !!groupId,
  });
}

// Fetch ALL group settlements (for analytics)
export function useAllGroupSettlements(groupId: string | undefined) {
  return useQuery({
    queryKey: ["group-settlements-all", groupId],
    queryFn: async () => {
      if (!groupId) return [];
      // Fetch with a very high limit to get all settlements
      const response = await apiClient.get(`/groups/${groupId}/settlements?limit=10000`);
      return response.data.data as GroupSettlement[];
    },
    enabled: !!groupId,
  });
}

export interface MemberExpenseShare {
  member_id: string;
  name: string | null;
  email: string | null;
  total_owed: number;
}

// Fetch aggregated expense splits by member (for analytics)
export function useGroupExpenseSplitsSummary(groupId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["group-expense-splits-summary", groupId],
    queryFn: async () => {
      if (!groupId) return [];
      const response = await apiClient.get(`/groups/${groupId}/expense-splits-summary`);
      return response.data.data as MemberExpenseShare[];
    },
    enabled: !!user && !!groupId,
  });
}

// Create a new group
export function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      const response = await apiClient.post("/groups", data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group created successfully!");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to create group";
      toast.error(errorMessage);
    },
  });
}

// Add member to group by name and email (no account required)
export function useAddGroupMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, name, email }: { groupId: string; name: string; email: string }) => {
      const response = await apiClient.post(`/groups/${groupId}/members`, { name, email });
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-members", variables.groupId] });
      toast.success("Member added successfully!");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to add member";
      toast.error(errorMessage);
    },
  });
}

// Remove member from group
export function useRemoveGroupMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, memberId }: { groupId: string; memberId: string }) => {
      await apiClient.delete(`/groups/${groupId}/members/${memberId}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-members", variables.groupId] });
      toast.success("Member removed");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to remove member";
      toast.error(errorMessage);
    },
  });
}

// Update group member
export function useUpdateGroupMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ memberId, groupId, name, nickname }: { memberId: string; groupId: string; name: string; nickname: string | null }) => {
      await apiClient.put(`/groups/${groupId}/members/${memberId}`, { name, nickname });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-members", variables.groupId] });
      toast.success("Member updated");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to update member";
      toast.error(errorMessage);
    },
  });
}

// Add group expense
export function useAddGroupExpense() {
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
      bankAccountId?: string;
      receipt_details?: any;
      categoryId?: string;
    }) => {
      const response = await apiClient.post(`/groups/${data.groupId}/expenses`, {
        description: data.description,
        amount: data.amount,
        paid_by_member_id: data.paidByMemberId,
        split_type: data.splitType,
        date: data.date,
        splits: data.splits.map(split => ({
          member_id: split.memberId,
          amount: split.amount
        })),
        record_in_personal: data.recordInPersonal,
        bank_account_id: data.bankAccountId,
        receipt_details: data.receipt_details,
        category_id: data.categoryId,
      });
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-expenses", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-expenses-all", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-expense-splits-summary", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      if (variables.recordInPersonal) {
        queryClient.invalidateQueries({ queryKey: ["expenses"] });
        queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
      }
      toast.success("Expense added!");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to add expense";
      toast.error(errorMessage);
    },
  });
}

// Delete group expense
export function useDeleteGroupExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ expenseId, groupId }: { expenseId: string; groupId: string }) => {
      await apiClient.delete(`/groups/${groupId}/expenses/${expenseId}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-expenses", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-expenses-all", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-expense-splits-summary", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      toast.success("Expense deleted");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to delete expense";
      toast.error(errorMessage);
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
      categoryId?: string;
    }) => {
      await apiClient.put(`/groups/${data.groupId}/expenses/${data.expenseId}`, {
        description: data.description,
        amount: data.amount,
        paid_by_member_id: data.paidByMemberId,
        split_type: data.splitType,
        date: data.date,
        splits: data.splits.map(split => ({
          member_id: split.memberId,
          amount: split.amount
        })),
        category_id: data.categoryId,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-expenses", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-expenses-all", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-expense-splits-summary", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["expense-splits", variables.expenseId] });
      toast.success("Expense updated!");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to update expense";
      toast.error(errorMessage);
    },
  });
}

// Record a settlement
export function useRecordSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      groupId: string;
      paidByMemberId: string;
      paidToMemberId: string;
      amount: number;
      note?: string;
      recordInPersonal?: boolean;
    }) => {
      await apiClient.post(`/groups/${data.groupId}/settlements`, {
        paid_by_member_id: data.paidByMemberId,
        paid_to_member_id: data.paidToMemberId,
        amount: data.amount,
        note: data.note,
        record_in_personal: data.recordInPersonal,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-settlements", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-settlements-all", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Settlement recorded!");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to record settlement";
      toast.error(errorMessage);
    },
  });
}

// Delete a settlement (undo)
export function useDeleteSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ settlementId, groupId }: { settlementId: string; groupId: string }) => {
      await apiClient.delete(`/groups/${groupId}/settlements/${settlementId}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["group-settlements", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-settlements-all", variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-balances", variables.groupId] });
      toast.success("Settlement undone");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to undo settlement";
      toast.error(errorMessage);
    },
  });
}

// Join a group by invite code
export function useJoinGroupByCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteCode: string) => {
      const response = await apiClient.post(`/groups/join/${inviteCode}`);
      return response.data.data;
    },
    onSuccess: (group) => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success(`Joined "${group.name}" successfully!`);
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to join group";
      toast.error(errorMessage);
    },
  });
}

// Delete a group
export function useDeleteGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      await apiClient.delete(`/groups/${groupId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group deleted");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to delete group";
      toast.error(errorMessage);
    },
  });
}

// Archive a group
export function useArchiveGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      await apiClient.put(`/groups/${groupId}`, { is_archived: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group archived");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to archive group";
      toast.error(errorMessage);
    },
  });
}

// Unarchive a group
export function useUnarchiveGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      await apiClient.put(`/groups/${groupId}`, { is_archived: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group restored");
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to restore group";
      toast.error(errorMessage);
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
