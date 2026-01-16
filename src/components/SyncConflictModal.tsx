import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, RefreshCw, Trash2, Save } from "lucide-react";
import { PendingExpense } from "@/hooks/useOfflineSync";
import { useOfflineSyncContext } from "@/contexts/OfflineSyncContext";
import { useCategories, useBankAccounts } from "@/hooks/useExpenses";

interface SyncConflictModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  failedExpense: {
    expense: PendingExpense;
    error: string;
  } | null;
}

export const SyncConflictModal = ({
  open,
  onOpenChange,
  failedExpense,
}: SyncConflictModalProps) => {
  const { updateFailedExpense, retryFailedExpense, removeFailedExpense, isSyncing } = useOfflineSyncContext();
  const { data: categories = [] } = useCategories();
  const { data: bankAccounts = [] } = useBankAccounts();

  const [editedExpense, setEditedExpense] = useState<Partial<PendingExpense>>({});

  if (!failedExpense) return null;

  const { expense, error } = failedExpense;

  const currentAmount = editedExpense.amount ?? expense.amount;
  const currentDescription = editedExpense.description ?? expense.description ?? "";
  const currentCategoryId = editedExpense.category_id ?? expense.category_id ?? "";
  const currentBankAccountId = editedExpense.bank_account_id ?? expense.bank_account_id ?? "";
  const currentDate = editedExpense.date ?? expense.date ?? "";

  const handleSaveAndRetry = () => {
    const updatedExpense: PendingExpense = {
      ...expense,
      amount: currentAmount,
      description: currentDescription || null,
      category_id: currentCategoryId || null,
      bank_account_id: currentBankAccountId || null,
      date: currentDate || undefined,
    };
    updateFailedExpense(expense.id, updatedExpense);
    retryFailedExpense(expense.id);
    onOpenChange(false);
    setEditedExpense({});
  };

  const handleRetryWithoutChanges = () => {
    retryFailedExpense(expense.id);
    onOpenChange(false);
    setEditedExpense({});
  };

  const handleDiscard = () => {
    removeFailedExpense(expense.id);
    onOpenChange(false);
    setEditedExpense({});
  };

  const getErrorGuidance = (errorMessage: string): string => {
    if (errorMessage.includes("category")) {
      return "The selected category may no longer exist. Try selecting a different category.";
    }
    if (errorMessage.includes("bank_account") || errorMessage.includes("account")) {
      return "The selected bank account may no longer exist. Try selecting a different account.";
    }
    if (errorMessage.includes("duplicate")) {
      return "This expense may already exist. Consider discarding this duplicate.";
    }
    if (errorMessage.includes("permission") || errorMessage.includes("policy")) {
      return "There may be a permission issue. Try logging out and back in.";
    }
    if (errorMessage.includes("network") || errorMessage.includes("fetch")) {
      return "Network error occurred. Please check your connection and try again.";
    }
    return "Review the expense details and try syncing again.";
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) setEditedExpense({});
      onOpenChange(isOpen);
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Sync Conflict
          </DialogTitle>
          <DialogDescription>
            This expense failed to sync. You can edit it and retry, or discard it.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Error Info */}
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm font-medium text-destructive">Error:</p>
            <p className="text-sm text-destructive/80">{error}</p>
            <p className="text-xs text-muted-foreground mt-2">
              💡 {getErrorGuidance(error)}
            </p>
          </div>

          {/* Edit Form */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={currentAmount}
                onChange={(e) => setEditedExpense(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={currentDescription}
                onChange={(e) => setEditedExpense(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={currentCategoryId}
                onValueChange={(value) => setEditedExpense(prev => ({ ...prev, category_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No category</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bankAccount">Bank Account</Label>
              <Select
                value={currentBankAccountId}
                onValueChange={(value) => setEditedExpense(prev => ({ ...prev, bank_account_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No account</SelectItem>
                  {bankAccounts.map((acc) => (
                    <SelectItem key={acc.id} value={acc.id}>
                      {acc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={currentDate}
                onChange={(e) => setEditedExpense(prev => ({ ...prev, date: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="destructive"
            onClick={handleDiscard}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Discard
          </Button>
          <Button
            variant="outline"
            onClick={handleRetryWithoutChanges}
            disabled={isSyncing}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
            Retry
          </Button>
          <Button
            onClick={handleSaveAndRetry}
            disabled={isSyncing}
            className="gap-2"
          >
            <Save className="w-4 h-4" />
            Save & Retry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
