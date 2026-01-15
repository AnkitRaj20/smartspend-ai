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

const STORAGE_KEY = "pending_expenses";

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingExpenses, setPendingExpenses] = useState<PendingExpense[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Load pending expenses from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setPendingExpenses(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse pending expenses:", e);
      }
    }
  }, []);

  // Save pending expenses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pendingExpenses));
  }, [pendingExpenses]);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: "Back online",
        description: pendingExpenses.length > 0 
          ? `Syncing ${pendingExpenses.length} pending expense(s)...`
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
    const failedExpenses: PendingExpense[] = [];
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
      } catch (error) {
        console.error("Failed to sync expense:", expense.id, error);
        failedExpenses.push(expense);
      }
    }

    setPendingExpenses(failedExpenses);
    setIsSyncing(false);

    if (syncedCount > 0) {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
      
      toast({
        title: "Sync complete",
        description: `${syncedCount} expense(s) synced successfully${failedExpenses.length > 0 ? `. ${failedExpenses.length} failed.` : ""}`,
      });
    }

    return { synced: syncedCount, failed: failedExpenses.length };
  }, [user, pendingExpenses, isSyncing, queryClient]);

  // Remove a pending expense
  const removePendingExpense = useCallback((id: string) => {
    setPendingExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // Clear all pending expenses
  const clearPendingExpenses = useCallback(() => {
    setPendingExpenses([]);
  }, []);

  return {
    isOnline,
    pendingExpenses,
    pendingCount: pendingExpenses.length,
    isSyncing,
    addExpenseOffline,
    syncPendingExpenses,
    removePendingExpense,
    clearPendingExpenses,
  };
};
