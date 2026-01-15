import React, { createContext, useContext, ReactNode } from "react";
import { useOfflineSync, PendingExpense } from "@/hooks/useOfflineSync";

interface OfflineSyncContextType {
  isOnline: boolean;
  pendingExpenses: PendingExpense[];
  pendingCount: number;
  isSyncing: boolean;
  addExpenseOffline: (expense: Omit<PendingExpense, "id" | "created_at">) => Promise<{
    success: boolean;
    synced: boolean;
    data?: any;
    pending?: PendingExpense;
  }>;
  syncPendingExpenses: () => Promise<{ synced: number; failed: number } | undefined>;
  removePendingExpense: (id: string) => void;
  clearPendingExpenses: () => void;
}

const OfflineSyncContext = createContext<OfflineSyncContextType | undefined>(undefined);

export const OfflineSyncProvider = ({ children }: { children: ReactNode }) => {
  const offlineSync = useOfflineSync();

  return (
    <OfflineSyncContext.Provider value={offlineSync}>
      {children}
    </OfflineSyncContext.Provider>
  );
};

export const useOfflineSyncContext = () => {
  const context = useContext(OfflineSyncContext);
  if (!context) {
    throw new Error("useOfflineSyncContext must be used within an OfflineSyncProvider");
  }
  return context;
};
