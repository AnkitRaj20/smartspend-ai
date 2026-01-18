import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Expense {
  id: string;
  amount: number;
  description: string | null;
  date: string;
  category_id: string | null;
  bank_account_id: string | null;
  is_recurring: boolean;
  created_at: string;
  categories?: { name: string; icon: string; color: string } | null;
  bank_accounts?: { name: string } | null;
}

export const useExpenses = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["expenses", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select(`*, categories(name, icon, color), bank_accounts(name)`)
        .eq("user_id", user!.id)
        .order("date", { ascending: false });
      if (error) throw error;
      return data as Expense[];
    },
    enabled: !!user,
  });
};

// Get expenses for current month only (for budget calculation)
export const useCurrentMonthExpenses = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["expenses_current_month", user?.id],
    queryFn: async () => {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      const { data, error } = await supabase
        .from("expenses")
        .select(`*, categories(name, icon, color), bank_accounts(name)`)
        .eq("user_id", user!.id)
        .gte("date", startOfMonth.toISOString().split('T')[0])
        .lte("date", endOfMonth.toISOString().split('T')[0])
        .order("date", { ascending: false });
      if (error) throw error;
      return data as Expense[];
    },
    enabled: !!user,
  });
};

export const useAddExpense = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (expense: {
      amount: number;
      description?: string;
      category_id?: string;
      bank_account_id?: string;
      date?: string;
    }) => {
      const { data, error } = await supabase
        .from("expenses")
        .insert({ ...expense, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};

export const useCategories = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["categories", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

export const useAddCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (category: {
      name: string;
      icon?: string;
      color?: string;
    }) => {
      const { data, error } = await supabase
        .from("categories")
        .insert({
          user_id: user!.id,
          name: category.name,
          icon: category.icon || 'folder',
          color: category.color || '#10b981',
          is_default: false,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
};

export const useBankAccounts = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["bank_accounts", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bank_accounts")
        .select("*")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

export const useBudgetLimits = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["budget_limits", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("budget_limits")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};
