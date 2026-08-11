import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expensesService, categoriesService, bankAccountsService, budgetService } from "@/services/dataService";
import { useAuth } from "@/contexts/AuthContext";

export interface Expense {
  id: string;
  amount: number;
  description: string | null;
  date: string;
  category_id: string | null;
  bank_account_id: string | null;
  is_recurring: boolean;
  type?: 'expense' | 'income';
  created_at: string;
  categories?: { name: string; icon: string; color: string } | null;
  bank_accounts?: { name: string } | null;
  receipt_details?: any;
}

export const useExpenses = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["expenses", user?.id],
    queryFn: async () => {
      return await expensesService.getExpenses();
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
      return await expensesService.getCurrentMonthExpenses();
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
      type?: 'expense' | 'income';
    }) => {
      return await expensesService.createExpense(expense);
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
      return await categoriesService.getCategories();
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
      return await categoriesService.createCategory(category);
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
      return await bankAccountsService.getBankAccounts();
    },
    enabled: !!user,
  });
};

export const useBudgetLimits = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["budget_limits", user?.id],
    queryFn: async () => {
      return await budgetService.getBudget();
    },
    enabled: !!user,
  });
};
