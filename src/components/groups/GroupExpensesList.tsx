import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGroupExpenses, useGroupMembers, useDeleteGroupExpense, getMemberDisplayName, GroupExpense } from "@/hooks/useGroups";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Receipt, Pencil } from "lucide-react";
import { EditGroupExpenseModal } from "./EditGroupExpenseModal";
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
  const [editingExpense, setEditingExpense] = useState<GroupExpense | null>(null);

  const getMemberById = (memberId: string) => members.find((m) => m.id === memberId);
  const currentUserMember = members.find((m) => m.user_id === user?.id);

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
              const payer = getMemberById(expense.paid_by_member_id);
              const isCreator = expense.created_by === user?.id;
              const isPayerMe = expense.paid_by_member_id === currentUserMember?.id;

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
                          {isPayerMe ? "You" : payer ? getMemberDisplayName(payer) : "Unknown"}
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
                      <div className="flex items-center gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon-sm"
                          onClick={() => setEditingExpense(expense)}
                        >
                          <Pencil className="w-4 h-4 text-muted-foreground hover:text-primary" />
                        </Button>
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
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      {editingExpense && (
        <EditGroupExpenseModal
          open={!!editingExpense}
          onOpenChange={(open) => !open && setEditingExpense(null)}
          groupId={groupId}
          expense={editingExpense}
        />
      )}
    </Card>
  );
}
