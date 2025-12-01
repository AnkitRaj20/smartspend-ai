import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Trash2, Calendar, RefreshCw, Plus } from "lucide-react";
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
      toast.success(currentState ? "Recurring expense paused" : "Recurring expense activated");
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Recurring expense deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleProcessNow = async () => {
    try {
      const count = await processMutation.mutateAsync();
      toast.success(`Processed ${count} recurring expense(s)`);
    } catch {
      toast.error("Failed to process recurring expenses");
    }
  };

  const frequencyLabel = {
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold">Recurring Expenses</CardTitle>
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
        {!recurringExpenses?.length ? (
          <div className="text-center py-8 text-muted-foreground">
            No recurring expenses set up yet
          </div>
        ) : (
          <div className="space-y-3">
            {recurringExpenses.map((expense) => (
              <div
                key={expense.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  expense.is_active ? "bg-card" : "bg-muted/50 opacity-60"
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">₹{expense.amount.toLocaleString()}</span>
                    <Badge variant="secondary" className="text-xs">
                      {frequencyLabel[expense.frequency]}
                    </Badge>
                    {expense.categories && (
                      <Badge
                        variant="outline"
                        style={{ borderColor: expense.categories.color, color: expense.categories.color }}
                      >
                        {expense.categories.name}
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {expense.description || "No description"}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <Calendar className="h-3 w-3" />
                    Next: {format(new Date(expense.next_due_date), "MMM d, yyyy")}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    checked={expense.is_active}
                    onCheckedChange={() => handleToggle(expense.id, expense.is_active)}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(expense.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
