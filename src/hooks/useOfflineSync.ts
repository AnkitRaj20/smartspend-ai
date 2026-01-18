import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { sendInngestEvent } from "@/lib/inngest";

export interface PendingExpense {
  id: string;
  amount: number;
  description?: string | null;
  category_id?: string | null;
  bank_account_id?: string | null;
  date?: string;
  created_at: string;
}

export interface FailedExpense {
  expense: PendingExpense;
  error: string;
  failedAt: string;
  retryCount: number;
}

const STORAGE_KEY = "pending_expenses";
const FAILED_STORAGE_KEY = "failed_expenses";

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingExpenses, setPendingExpenses] = useState<PendingExpense[]>([]);
  const [failedExpenses, setFailedExpenses] = useState<FailedExpense[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Load pending and failed expenses from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setPendingExpenses(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse pending expenses:", e);
      }
    }
    const failedStored = localStorage.getItem(FAILED_STORAGE_KEY);
    if (failedStored) {
      try {
        setFailedExpenses(JSON.parse(failedStored));
      } catch (e) {
        console.error("Failed to parse failed expenses:", e);
      }
    }
  }, []);

  // Save pending expenses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pendingExpenses));
  }, [pendingExpenses]);

  // Save failed expenses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(FAILED_STORAGE_KEY, JSON.stringify(failedExpenses));
  }, [failedExpenses]);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: "🌐 Back online",
        description: pendingExpenses.length > 0 
          ? `Starting sync of ${pendingExpenses.length} pending expense${pendingExpenses.length > 1 ? "s" : ""}...`
          : "You're connected to the internet",
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: "You're offline",
        description: "Expenses will be saved locally and synced when you're back online",
        variant: "destructive",
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [pendingExpenses.length]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && pendingExpenses.length > 0 && !isSyncing && user) {
      syncPendingExpenses();
    }
  }, [isOnline, user]);

  // Add expense (offline-first)
  const addExpenseOffline = useCallback(async (expense: Omit<PendingExpense, "id" | "created_at">) => {
    const pendingExpense: PendingExpense = {
      ...expense,
      id: `pending_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString(),
    };

    if (isOnline && user) {
      // Try to add directly
      try {
        const { data, error } = await supabase
          .from("expenses")
          .insert({ ...expense, user_id: user.id })
          .select()
          .single();

        if (error) throw error;

        // Trigger budget alert
        if (data) {
          sendInngestEvent("expense/created", {
            userId: user.id,
            amount: expense.amount,
            expenseId: data.id,
          }).catch(console.error);
        }

        queryClient.invalidateQueries({ queryKey: ["expenses"] });
        queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
        
        return { success: true, synced: true, data };
      } catch (error) {
        // If online but request failed, save locally
        console.error("Failed to add expense online, saving locally:", error);
        setPendingExpenses((prev) => [...prev, pendingExpense]);
        return { success: true, synced: false, pending: pendingExpense };
      }
    } else {
      // Offline - save locally
      setPendingExpenses((prev) => [...prev, pendingExpense]);
      return { success: true, synced: false, pending: pendingExpense };
    }
  }, [isOnline, user, queryClient]);

  // Sync all pending expenses
  const syncPendingExpenses = useCallback(async () => {
    if (!user || pendingExpenses.length === 0 || isSyncing) return;

    setIsSyncing(true);
    const newlyFailed: FailedExpense[] = [];
    let syncedCount = 0;

    for (const expense of pendingExpenses) {
      try {
        const { data, error } = await supabase
          .from("expenses")
          .insert({
            amount: expense.amount,
            description: expense.description,
            category_id: expense.category_id,
            bank_account_id: expense.bank_account_id,
            date: expense.date,
            user_id: user.id,
          })
          .select()
          .single();

        if (error) throw error;

        // Trigger budget alert for synced expense
        if (data) {
          sendInngestEvent("expense/created", {
            userId: user.id,
            amount: expense.amount,
            expenseId: data.id,
          }).catch(console.error);
        }

        syncedCount++;
      } catch (error: any) {
        console.error("Failed to sync expense:", expense.id, error);
        const errorMessage = error?.message || error?.toString() || "Unknown error occurred";
        
        // Check if already in failed list
        const existingFailed = failedExpenses.find(f => f.expense.id === expense.id);
        newlyFailed.push({
          expense,
          error: errorMessage,
          failedAt: new Date().toISOString(),
          retryCount: existingFailed ? existingFailed.retryCount + 1 : 1,
        });
      }
    }

    setPendingExpenses([]);
    setFailedExpenses(prev => {
      // Merge new failures with existing (update retry counts)
      const updatedFailed = [...prev];
      for (const failed of newlyFailed) {
        const existingIndex = updatedFailed.findIndex(f => f.expense.id === failed.expense.id);
        if (existingIndex >= 0) {
          updatedFailed[existingIndex] = failed;
        } else {
          updatedFailed.push(failed);
        }
      }
      return updatedFailed;
    });
    setIsSyncing(false);

    if (syncedCount > 0) {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
    }

    if (syncedCount > 0 || newlyFailed.length > 0) {
      // Show appropriate notification based on sync results
      if (syncedCount > 0 && newlyFailed.length === 0) {
        // All synced successfully - celebratory message
        toast({
          title: "✓ All synced!",
          description: `Successfully synced ${syncedCount} expense${syncedCount > 1 ? "s" : ""}. Your data is up to date.`,
          variant: "default",
        });
      } else if (syncedCount > 0 && newlyFailed.length > 0) {
        // Partial success
        toast({
          title: "Partially synced",
          description: `${syncedCount} expense${syncedCount > 1 ? "s" : ""} synced. ${newlyFailed.length} failed - check the sync indicator for details.`,
          variant: "default",
        });
      } else {
        // All failed
        toast({
          title: "Sync failed",
          description: `${newlyFailed.length} expense${newlyFailed.length > 1 ? "s" : ""} failed to sync. Check the sync indicator to retry.`,
          variant: "destructive",
        });
      }
    }

    return { synced: syncedCount, failed: newlyFailed.length };
  }, [user, pendingExpenses, failedExpenses, isSyncing, queryClient]);

  // Retry a specific failed expense
  const retryFailedExpense = useCallback(async (id: string) => {
    const failedItem = failedExpenses.find(f => f.expense.id === id);
    if (!failedItem || !user || isSyncing) return;

    setIsSyncing(true);
    const { expense } = failedItem;

    try {
      const { data, error } = await supabase
        .from("expenses")
        .insert({
          amount: expense.amount,
          description: expense.description,
          category_id: expense.category_id,
          bank_account_id: expense.bank_account_id,
          date: expense.date,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Remove from failed list
      setFailedExpenses(prev => prev.filter(f => f.expense.id !== id));

      // Trigger budget alert
      if (data) {
        sendInngestEvent("expense/created", {
          userId: user.id,
          amount: expense.amount,
          expenseId: data.id,
        }).catch(console.error);
      }

      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });

      toast({
        title: "Expense synced",
        description: "The expense was successfully saved.",
      });
    } catch (error: any) {
      const errorMessage = error?.message || error?.toString() || "Unknown error occurred";
      setFailedExpenses(prev => prev.map(f => 
        f.expense.id === id 
          ? { ...f, error: errorMessage, failedAt: new Date().toISOString(), retryCount: f.retryCount + 1 }
          : f
      ));
      toast({
        title: "Sync failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  }, [user, failedExpenses, isSyncing, queryClient]);

  // Update a failed expense before retrying
  const updateFailedExpense = useCallback((id: string, updatedExpense: PendingExpense) => {
    setFailedExpenses(prev => prev.map(f => 
      f.expense.id === id 
        ? { ...f, expense: updatedExpense }
        : f
    ));
  }, []);

  // Remove a failed expense
  const removeFailedExpense = useCallback((id: string) => {
    setFailedExpenses(prev => prev.filter(f => f.expense.id !== id));
  }, []);

  // Remove a pending expense
  const removePendingExpense = useCallback((id: string) => {
    setPendingExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // Clear all pending expenses
  const clearPendingExpenses = useCallback(() => {
    setPendingExpenses([]);
  }, []);

  // Clear all failed expenses
  const clearFailedExpenses = useCallback(() => {
    setFailedExpenses([]);
  }, []);

  return {
    isOnline,
    pendingExpenses,
    failedExpenses,
    pendingCount: pendingExpenses.length,
    failedCount: failedExpenses.length,
    isSyncing,
    addExpenseOffline,
    syncPendingExpenses,
    retryFailedExpense,
    updateFailedExpense,
    removePendingExpense,
    removeFailedExpense,
    clearPendingExpenses,
    clearFailedExpenses,
  };
};
