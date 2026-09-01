import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Trash2, Calendar, RefreshCw, Plus, TrendingUp, TrendingDown, Edit, Repeat } from "lucide-react";
import { useRecurringExpenses, useToggleRecurringExpense, useDeleteRecurringExpense, useProcessRecurringExpenses, RecurringExpense } from "@/hooks/useRecurringExpenses";
import { EditRecurringExpenseModal } from "@/components/EditRecurringExpenseModal";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { toast } from "sonner";
import { format } from "date-fns";

interface RecurringExpensesListProps {
  onAddNew: () => void;
}

export const RecurringExpensesList = ({ onAddNew }: RecurringExpensesListProps) => {
  const { data: recurringExpenses, isLoading } = useRecurringExpenses();
  const toggleMutation = useToggleRecurringExpense();
  const deleteMutation = useDeleteRecurringExpense();
  const processMutation = useProcessRecurringExpenses();

  const [editingExpense, setEditingExpense] = useState<RecurringExpense | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<RecurringExpense | null>(null);

  const handleToggle = async (id: string, currentState: boolean) => {
    try {
      await toggleMutation.mutateAsync({ id, is_active: !currentState });
      toast.success(currentState ? "Recurring transaction paused" : "Recurring transaction activated");
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleEdit = (item: RecurringExpense) => {
    setEditingExpense(item);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (item: RecurringExpense) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteMutation.mutateAsync(itemToDelete.id);
      toast.success("Recurring transaction deleted");
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleProcessNow = async () => {
    try {
      const result = await processMutation.mutateAsync();
      const count = result?.count || 0;
      toast.success(`Processed ${count} recurring transaction(s)`);
    } catch {
      toast.error("Failed to process recurring transactions");
    }
  };

  const frequencyLabel: Record<string, string> = {
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    weekdays_5: "Mon-Fri",
    weekdays_6: "Mon-Sat",
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  const expenses = recurringExpenses?.filter((e) => e.type === "expense") || [];
  const income = recurringExpenses?.filter((e) => e.type === "income") || [];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111111] rounded-[24px] p-6 sm:p-8 border border-black/5 dark:border-white/10 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
          <h2 className="text-xl font-medium tracking-tight text-black dark:text-white">Recurring Transactions</h2>
          <div className="flex gap-2 flex-wrap">
            <button 
              className="flex items-center justify-center gap-2 px-4 py-2 bg-[#F5F5F5] dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-full text-sm font-medium text-black/80 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50 flex-1 sm:flex-none"
              onClick={handleProcessNow} 
              disabled={processMutation.isPending}
            >
              <RefreshCw className={`h-4 w-4 ${processMutation.isPending ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Process Now</span>
            </button>
            <button 
              className="flex items-center justify-center gap-2 px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full text-sm font-medium hover:scale-95 transition-transform duration-200 shadow-sm flex-1 sm:flex-none"
              onClick={onAddNew}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add New</span>
            </button>
          </div>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-4">
            Transactions are automatically processed daily at 6:00 AM
          </p>

          {/* Income Section */}
          {income.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Recurring Income
              </h3>
              <div className="space-y-3">
                {income.map((item) => (
                  <TransactionItem
                    key={item.id}
                    item={item}
                    frequencyLabel={frequencyLabel}
                    onToggle={handleToggle}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                    isDeleting={deleteMutation.isPending}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Expenses Section */}
          {expenses.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-500" />
                Recurring Expenses
              </h3>
              <div className="space-y-3">
                {expenses.map((item) => (
                  <TransactionItem
                    key={item.id}
                    item={item}
                    frequencyLabel={frequencyLabel}
                    onToggle={handleToggle}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                    isDeleting={deleteMutation.isPending}
                  />
                ))}
              </div>
            </div>
          )}

          {!recurringExpenses?.length && (
            <div className="-m-4">
              <EmptyState
                icon={<Repeat className="w-16 h-16" />}
                title="No Recurring Transactions"
                description="Set up recurring expenses like subscriptions, rent, or salary to automate your tracking."
                action={{
                  label: "Add Recurring Transaction",
                  onClick: onAddNew,
                  icon: <Plus />,
                }}
                tip={
                  <>
                    <strong>Examples:</strong> Netflix (₹199/month), Rent (₹15,000/month), Salary (₹50,000/month)
                  </>
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <EditRecurringExpenseModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        expense={editingExpense}
      />

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Delete Recurring Transaction?"
        description="This will permanently delete:"
        itemName={itemToDelete ? `"${itemToDelete.description || 'transaction'}" (₹${itemToDelete.amount}) - ${itemToDelete.type === 'income' ? 'Income' : 'Expense'}` : ""}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

interface TransactionItemProps {
  item: RecurringExpense;
  frequencyLabel: Record<string, string>;
  onToggle: (id: string, currentState: boolean) => void;
  onEdit: (item: RecurringExpense) => void;
  onDelete: (item: RecurringExpense) => void;
  isDeleting: boolean;
}

const TransactionItem = ({ item, frequencyLabel, onToggle, onEdit, onDelete, isDeleting }: TransactionItemProps) => {
  const isIncome = item.type === "income";

  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl border transition-colors ${item.is_active ? "bg-[#F5F5F5] dark:bg-white/[0.03] border-black/5 dark:border-white/10 hover:border-black/10 dark:hover:border-white/20" : "bg-black/5 dark:bg-black/20 border-transparent opacity-60"}`}
    >
      {/* Mobile Layout: Stack vertically */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Amount and Frequency Badge */}
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={`font-semibold text-lg sm:text-xl tracking-tight ${isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-black dark:text-white"}`}>
              {isIncome ? "+" : "-"}₹{item.amount.toLocaleString()}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-black/5 dark:bg-white/10 text-black/60 dark:text-white/60 shrink-0">
              {frequencyLabel[item.frequency] || item.frequency}
            </span>
          </div>

          {/* Description */}
          <div className="text-sm text-black/60 dark:text-white/60 mb-3 line-clamp-2">
            {item.description || "No description"}
          </div>

          {/* Category and Bank Account Badges - Now on separate line with wrapping */}
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {item.categories && (
              <span
                className="px-2 py-0.5 rounded-full text-xs border bg-transparent"
                style={{ borderColor: item.categories.color, color: item.categories.color }}
              >
                {item.categories.name}
              </span>
            )}
            {item.bank_accounts && (
              <span className="px-2 py-0.5 rounded-full text-xs border border-black/10 dark:border-white/20 text-black/60 dark:text-white/60">
                {item.bank_accounts.name}
              </span>
            )}
          </div>

          {/* Next Due Date */}
          <div className="flex items-center gap-1.5 text-xs text-black/50 dark:text-white/50">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>Next: {format(new Date(item.next_due_date), "MMM d, yyyy")}</span>
          </div>
        </div>

        {/* Action Buttons - Horizontal on mobile, vertical on desktop */}
        <div className="flex sm:flex-col items-center justify-end gap-3 sm:gap-2 ml-auto sm:ml-0">
          <button
            className="p-2 text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white transition-colors"
            onClick={() => onEdit(item)}
          >
            <Edit className="h-4 w-4" />
          </button>
          <Switch
            checked={item.is_active}
            onCheckedChange={() => onToggle(item.id, item.is_active)}
          />
          <button
            className="p-2 text-red-500/70 hover:text-red-500 transition-colors"
            onClick={() => onDelete(item)}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};