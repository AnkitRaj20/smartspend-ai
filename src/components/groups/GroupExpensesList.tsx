import { useAuth } from "@/contexts/AuthContext";
import { useGroupExpenses, useGroupMembers, useDeleteGroupExpense, GroupMember } from "@/hooks/useGroups";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Receipt } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface GroupExpensesListProps {
  groupId: string;
}

export function GroupExpensesList({ groupId }: GroupExpensesListProps) {
  const { user } = useAuth();
  const { data: expenses = [], isLoading } = useGroupExpenses(groupId);
  const { data: members = [] } = useGroupMembers(groupId);
  const deleteExpense = useDeleteGroupExpense();

  const getMemberName = (member: GroupMember | undefined) => {
    if (!member) return "Unknown";
    return member.nickname || member.profile?.full_name || member.profile?.email || "Unknown";
  };

  const getMemberById = (userId: string) => members.find((m) => m.user_id === userId);

  const handleDelete = async (expenseId: string) => {
    await deleteExpense.mutateAsync({ expenseId, groupId });
  };

  const getSplitLabel = (type: string) => {
    switch (type) {
      case "equal":
        return "Split equally";
      case "unequal":
        return "Exact amounts";
      case "percentage":
        return "By percentage";
      default:
        return type;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-sm">Loading expenses...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Expenses</CardTitle>
      </CardHeader>
      <CardContent>
        {expenses.length === 0 ? (
          <div className="text-center py-8">
            <Receipt className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No expenses yet</p>
            <p className="text-sm text-muted-foreground">Add your first group expense above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense) => {
              const payer = getMemberById(expense.paid_by);
              const isCreator = expense.created_by === user?.id;

              return (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground truncate">
                        {expense.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>
                        Paid by{" "}
                        <span className="font-medium">
                          {expense.paid_by === user?.id ? "You" : getMemberName(payer)}
                        </span>
                      </span>
                      <span>•</span>
                      <span>{getSplitLabel(expense.split_type)}</span>
                      <span>•</span>
                      <span>{new Date(expense.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">
                      ${Number(expense.amount).toFixed(2)}
                    </span>
                    {isCreator && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon-sm">
                            <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete expense?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will remove the expense and update everyone's balance.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(expense.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
