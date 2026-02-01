import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { recurringExpensesService } from "@/services/dataService";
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
      return await recurringExpensesService.getRecurringExpenses();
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
      return await recurringExpensesService.createRecurringExpense(expense);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring_expenses"] });
    },
  });
};

export const useUpdateRecurringExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      amount?: number;
      description?: string;
      category_id?: string | null;
      bank_account_id?: string | null;
      frequency?: FrequencyType;
      type?: TransactionType;
      next_due_date?: string;
    }) => {
      return await recurringExpensesService.updateRecurringExpense(id, data);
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
      return await recurringExpensesService.toggleRecurringExpense(id, is_active);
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
      await recurringExpensesService.deleteRecurringExpense(id);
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
      return await recurringExpensesService.processRecurringExpenses();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["recurring_expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};
