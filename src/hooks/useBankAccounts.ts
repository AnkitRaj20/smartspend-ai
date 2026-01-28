import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bankAccountsService } from "@/services/dataService";
import { useAuth } from "@/contexts/AuthContext";

export const useAddBankAccount = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (account: { name: string; initial_balance?: number }) => {
      return await bankAccountsService.createBankAccount(account);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};

export const useUpdateBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...account }: { id: string; name?: string; initial_balance?: number; current_balance?: number }) => {
      return await bankAccountsService.updateBankAccount(id, account);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};

export const useDeleteBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await bankAccountsService.deleteBankAccount(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};

export const useUpdatePrimaryBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await bankAccountsService.updatePrimaryBankAccount(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    },
  });
};
