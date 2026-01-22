import { useMutation, useQueryClient } from "@tanstack/react-query";
import { budgetService } from "@/services/dataService";
import { useAuth } from "@/contexts/AuthContext";

export const useUpdateBudget = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (budget: { monthly_limit?: number; weekly_limit?: number }) => {
      return await budgetService.updateBudget(budget);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget_limits"] });
    },
  });
};
