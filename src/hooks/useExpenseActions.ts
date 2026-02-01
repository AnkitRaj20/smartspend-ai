import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expensesService } from "@/services/dataService";

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...expense
    }: {
      id: string;
      amount?: number;
      description?: string | null;
      category_id?: string | null;
      bank_account_id?: string | null;
      date?: string;
      type?: 'expense' | 'income';
    }) => {
      return await expensesService.updateExpense(id, expense);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await expensesService.deleteExpense(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};
