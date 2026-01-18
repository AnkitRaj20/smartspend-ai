import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CloudOff, 
  RefreshCw, 
  Trash2, 
  AlertTriangle,
  Check,
  X,
  Edit2
} from "lucide-react";
import { useOfflineSyncContext } from "@/contexts/OfflineSyncContext";
import { PendingExpense } from "@/hooks/useOfflineSync";
import { SyncConflictModal } from "./SyncConflictModal";

export const PendingExpensesCard = () => {
  const { 
    pendingExpenses, 
    failedExpenses,
    isSyncing, 
    syncPendingExpenses, 
    removePendingExpense,
    retryFailedExpense,
    removeFailedExpense
  } = useOfflineSyncContext();
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [selectedFailedExpense, setSelectedFailedExpense] = useState<{
    expense: PendingExpense;
    error: string;
  } | null>(null);

  const totalPending = pendingExpenses.length + failedExpenses.length;

  if (totalPending === 0) return null;

  const handleResolveConflict = (expense: PendingExpense, error: string) => {
    setSelectedFailedExpense({ expense, error });
    setConflictModalOpen(true);
  };

  return (
    <>
      <Card className="border-warning/50 bg-warning/5">
        <CardHeader className="flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <CloudOff className="w-5 h-5 text-warning" />
            Pending Sync
            <Badge variant="secondary" className="ml-2">
              {totalPending}
            </Badge>
          </CardTitle>
          {pendingExpenses.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => syncPendingExpenses()}
              disabled={isSyncing}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
              Sync Now
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Pending Expenses */}
          {pendingExpenses.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Waiting to sync ({pendingExpenses.length})
              </p>
              {pendingExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-warning/20 flex items-center justify-center">
                      <CloudOff className="w-4 h-4 text-warning" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">
                        ₹{expense.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {expense.description || "No description"} • {new Date(expense.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removePendingExpense(expense.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Failed Expenses */}
          {failedExpenses.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-destructive font-medium uppercase tracking-wide flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Failed to sync ({failedExpenses.length})
              </p>
              {failedExpenses.map(({ expense, error }) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-destructive/10 border border-destructive/20"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-destructive/20 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm">
                        ₹{expense.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {expense.description || "No description"}
                      </p>
                      <p className="text-xs text-destructive truncate">
                        {error}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleResolveConflict(expense, error)}
                      className="text-muted-foreground hover:text-primary"
                      title="Resolve conflict"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => retryFailedExpense(expense.id)}
                      disabled={isSyncing}
                      className="text-muted-foreground hover:text-primary"
                      title="Retry sync"
                    >
                      <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeFailedExpense(expense.id)}
                      className="text-muted-foreground hover:text-destructive"
                      title="Discard"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <SyncConflictModal
        open={conflictModalOpen}
        onOpenChange={setConflictModalOpen}
        failedExpense={selectedFailedExpense}
      />
    </>
  );
};
