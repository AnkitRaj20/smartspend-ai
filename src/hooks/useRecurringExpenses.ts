import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type FrequencyType = "daily" | "weekly" | "monthly" | "weekdays_5" | "weekdays_6";
export type TransactionType = "expense" | "income";

export interface RecurringExpense {
  id: string;
  amount: number;
  description: string | null;
  category_id: string | null;
  bank_account_id: string | null;
  frequency: FrequencyType;
  next_due_date: string;
  is_active: boolean;
  created_at: string;
  type: TransactionType;
  categories?: { name: string; icon: string; color: string } | null;
  bank_accounts?: { name: string } | null;
}

export const useRecurringExpenses = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["recurring_expenses", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recurring_expenses")
        .select(`*, categories(name, icon, color), bank_accounts(name)`)
        .eq("user_id", user!.id)
        .order("next_due_date", { ascending: true });
      if (error) throw error;
      return data as RecurringExpense[];
    },
    enabled: !!user,
  });
};

export const useAddRecurringExpense = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (expense: {
      amount: number;
      description?: string;
      category_id?: string;
      bank_account_id?: string;
      frequency: FrequencyType;
      next_due_date?: string;
      type?: TransactionType;
    }) => {
      const { data, error } = await supabase
        .from("recurring_expenses")
        .insert({ ...expense, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring_expenses"] });
    },
  });
};

export const useToggleRecurringExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { data, error } = await supabase
        .from("recurring_expenses")
        .update({ is_active })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring_expenses"] });
    },
  });
};

export const useDeleteRecurringExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("recurring_expenses")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring_expenses"] });
    },
  });
};

export const useProcessRecurringExpenses = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("process_recurring_expenses");
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["recurring_expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};
