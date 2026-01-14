import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { sendInngestEvent } from "@/lib/inngest";
import { useAuth } from "@/contexts/AuthContext";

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
    }) => {
      const { data, error } = await supabase
        .from("expenses")
        .update(expense)
        .eq("id", id)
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

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};

export const useAddExpenseWithEvent = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (expense: {
      amount: number;
      description?: string | null;
      category_id?: string | null;
      bank_account_id?: string | null;
      date?: string;
    }) => {
      const { data, error } = await supabase
        .from("expenses")
        .insert({ ...expense, user_id: user?.id })
        .select()
        .single();
      if (error) throw error;
      
      // Trigger budget alert check asynchronously
      if (user?.id && data) {
        sendInngestEvent("expense/created", {
          userId: user.id,
          amount: expense.amount,
          expenseId: data.id,
        }).catch(console.error);
      }
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};
