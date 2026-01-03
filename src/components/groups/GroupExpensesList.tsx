import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGroupExpenses, useGroupMembers, useGroupSettlements, useDeleteGroupExpense, useDeleteSettlement, getMemberDisplayName, GroupExpense } from "@/hooks/useGroups";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Receipt, Pencil, ArrowRightLeft, Download, Undo2 } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface GroupExpensesListProps {
  groupId: string;
}

export function GroupExpensesList({ groupId }: GroupExpensesListProps) {
  const { user } = useAuth();
  const { data: expenses = [], isLoading } = useGroupExpenses(groupId);
  const { data: members = [] } = useGroupMembers(groupId);
  const { data: settlements = [] } = useGroupSettlements(groupId);
  const deleteExpense = useDeleteGroupExpense();
  const deleteSettlement = useDeleteSettlement();
  const [editingExpense, setEditingExpense] = useState<GroupExpense | null>(null);

  const getMemberById = (memberId: string) => members.find((m) => m.id === memberId);
  const currentUserMember = members.find((m) => m.user_id === user?.id);

  const handleDelete = async (expenseId: string) => {
    await deleteExpense.mutateAsync({ expenseId, groupId });
  };

  const handleUndoSettlement = async (settlementId: string) => {
    await deleteSettlement.mutateAsync({ settlementId, groupId });
  };

  const exportToCSV = () => {
    const headers = ["Date", "Type", "Description", "Paid By", "Amount"];
    const expenseRows = expenses.map((e) => {
      const payer = getMemberById(e.paid_by_member_id);
      return [
        new Date(e.date).toLocaleDateString(),
        "Expense",
        e.description,
        payer ? getMemberDisplayName(payer) : "Unknown",
        e.amount.toFixed(2),
      ];
    });
    const settlementRows = settlements.map((s) => {
      const payer = getMemberById(s.paid_by_member_id);
      const receiver = getMemberById(s.paid_to_member_id);
      return [
        new Date(s.created_at).toLocaleDateString(),
        "Settlement",
        `${payer ? getMemberDisplayName(payer) : "Unknown"} paid ${receiver ? getMemberDisplayName(receiver) : "Unknown"}${s.note ? ` - ${s.note}` : ""}`,
        payer ? getMemberDisplayName(payer) : "Unknown",
        s.amount.toFixed(2),
      ];
    });
    
    const allRows = [...expenseRows, ...settlementRows];
    const csvContent = [headers, ...allRows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `group-expenses-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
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
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Transactions</CardTitle>
        {(expenses.length > 0 || settlements.length > 0) && (
          <Button variant="outline" size="sm" onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-1" />
            Export CSV
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="expenses" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="expenses">Expenses ({expenses.length})</TabsTrigger>
            <TabsTrigger value="settlements">Settlements ({settlements.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="expenses">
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
          </TabsContent>

          <TabsContent value="settlements">
            {settlements.length === 0 ? (
              <div className="text-center py-8">
                <ArrowRightLeft className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No settlements yet</p>
                <p className="text-sm text-muted-foreground">Settle up with members from the balance summary</p>
              </div>
            ) : (
              <div className="space-y-3">
                {settlements.map((settlement) => {
                  const payer = getMemberById(settlement.paid_by_member_id);
                  const receiver = getMemberById(settlement.paid_to_member_id);
                  const isPayerMe = settlement.paid_by_member_id === currentUserMember?.id;
                  const isReceiverMe = settlement.paid_to_member_id === currentUserMember?.id;
                  const canUndo = isPayerMe || isReceiverMe;

                  return (
                    <div
                      key={settlement.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-green-500/10 hover:bg-green-500/20 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <ArrowRightLeft className="w-4 h-4 text-green-600" />
                          <p className="font-medium text-foreground">
                            {isPayerMe ? "You" : payer ? getMemberDisplayName(payer) : "Unknown"} paid{" "}
                            {isReceiverMe ? "You" : receiver ? getMemberDisplayName(receiver) : "Unknown"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          {settlement.note && <span>{settlement.note}</span>}
                          {settlement.note && <span>•</span>}
                          <span>{new Date(settlement.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-green-600">
                          ${Number(settlement.amount).toFixed(2)}
                        </span>
                        {canUndo && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon-sm">
                                <Undo2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Undo settlement?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will remove this settlement and update the group balances.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleUndoSettlement(settlement.id)}>
                                  Undo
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
          </TabsContent>
        </Tabs>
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
