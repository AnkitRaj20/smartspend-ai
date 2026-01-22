import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Trash2, Calendar, RefreshCw, Plus, TrendingUp, TrendingDown } from "lucide-react";
import { useRecurringExpenses, useToggleRecurringExpense, useDeleteRecurringExpense, useProcessRecurringExpenses } from "@/hooks/useRecurringExpenses";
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

  const handleToggle = async (id: string, currentState: boolean) => {
    try {
      await toggleMutation.mutateAsync({ id, is_active: !currentState });
      toast.success(currentState ? "Recurring transaction paused" : "Recurring transaction activated");
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Recurring transaction deleted");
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
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">Recurring Transactions</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleProcessNow} disabled={processMutation.isPending}>
              <RefreshCw className={`h-4 w-4 mr-1 ${processMutation.isPending ? "animate-spin" : ""}`} />
              Process Now
            </Button>
            <Button size="sm" onClick={onAddNew}>
              <Plus className="h-4 w-4 mr-1" />
              Add New
            </Button>
          </div>
        </CardHeader>
        <CardContent>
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
                    onDelete={handleDelete}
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
                    onDelete={handleDelete}
                    isDeleting={deleteMutation.isPending}
                  />
                ))}
              </div>
            </div>
          )}

          {!recurringExpenses?.length && (
            <div className="text-center py-8 text-muted-foreground">
              No recurring transactions set up yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

interface TransactionItemProps {
  item: {
    id: string;
    amount: number;
    description: string | null;
    frequency: string;
    next_due_date: string;
    is_active: boolean;
    type?: string;
    categories?: { name: string; icon: string; color: string } | null;
    bank_accounts?: { name: string } | null;
  };
  frequencyLabel: Record<string, string>;
  onToggle: (id: string, currentState: boolean) => void;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

const TransactionItem = ({ item, frequencyLabel, onToggle, onDelete, isDeleting }: TransactionItemProps) => {
  const isIncome = item.type === "income";

  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg border ${item.is_active ? "bg-card" : "bg-muted/50 opacity-60"
        }`}
    >
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className={`font-medium ${isIncome ? "text-green-600" : ""}`}>
            {isIncome ? "+" : "-"}₹{item.amount.toLocaleString()}
          </span>
          <Badge variant="secondary" className="text-xs">
            {frequencyLabel[item.frequency] || item.frequency}
          </Badge>
          {item.categories && (
            <Badge
              variant="outline"
              style={{ borderColor: item.categories.color, color: item.categories.color }}
            >
              {item.categories.name}
            </Badge>
          )}
          {item.bank_accounts && (
            <Badge variant="outline" className="text-xs">
              {item.bank_accounts.name}
            </Badge>
          )}
        </div>
        <div className="text-sm text-muted-foreground mt-1">
          {item.description || "No description"}
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
          <Calendar className="h-3 w-3" />
          Next: {format(new Date(item.next_due_date), "MMM d, yyyy")}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Switch
          checked={item.is_active}
          onCheckedChange={() => onToggle(item.id, item.is_active)}
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(item.id)}
          disabled={isDeleting}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
};