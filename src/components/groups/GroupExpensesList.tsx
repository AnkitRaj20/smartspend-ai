import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGroupExpenses, useGroupMembers, useGroupSettlements, useDeleteGroupExpense, useDeleteSettlement, getMemberDisplayName, GroupExpense } from "@/hooks/useGroups";
import apiClient from "@/services/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Receipt, Pencil, ArrowRightLeft, Download, Undo2, ChevronLeft, ChevronRight } from "lucide-react";
import { EditGroupExpenseModal } from "./EditGroupExpenseModal";
import { ReceiptDetailsSheet } from "@/components/transactions/ReceiptDetailsSheet";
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
  const [expensesPage, setExpensesPage] = useState(1);
  const [settlementsPage, setSettlementsPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { data: expensesData, isLoading: expensesLoading } = useGroupExpenses(groupId, expensesPage, itemsPerPage);
  const { data: settlementsData, isLoading: settlementsLoading } = useGroupSettlements(groupId, settlementsPage, itemsPerPage);
  const { data: members = [] } = useGroupMembers(groupId);
  const deleteExpense = useDeleteGroupExpense();
  const deleteSettlement = useDeleteSettlement();
  const [editingExpense, setEditingExpense] = useState<GroupExpense | null>(null);

  const [receiptSheetOpen, setReceiptSheetOpen] = useState(false);
  const [selectedReceiptDetails, setSelectedReceiptDetails] = useState<any>(null);
  const [selectedReceiptDate, setSelectedReceiptDate] = useState<string | undefined>();
  const [selectedReceiptAmount, setSelectedReceiptAmount] = useState<number | undefined>();

  const expenses = expensesData?.data || [];
  const expensesPagination = expensesData?.pagination || { totalItems: 0, totalPages: 0, currentPage: 1, itemsPerPage };
  const settlements = settlementsData?.data || [];
  const settlementsPagination = settlementsData?.pagination || { totalItems: 0, totalPages: 0, currentPage: 1, itemsPerPage };
  const isLoading = expensesLoading || settlementsLoading;

  const getMemberById = (memberId: string) => members.find((m) => m.id === memberId);
  const currentUserMember = members.find((m) => m.user_id === user?.id);

  const handleDelete = async (expenseId: string) => {
    await deleteExpense.mutateAsync({ expenseId, groupId });
  };

  const handleUndoSettlement = async (settlementId: string) => {
    await deleteSettlement.mutateAsync({ settlementId, groupId });
  };

  const exportAllToCSV = async () => {
    try {
      // Fetch all expenses and settlements (without pagination)
      const [expensesResponse, settlementsResponse] = await Promise.all([
        apiClient.get(`/groups/${groupId}/expenses?limit=10000`),
        apiClient.get(`/groups/${groupId}/settlements?limit=10000`)
      ]);

      const allExpenses = expensesResponse.data.data;
      const allSettlements = settlementsResponse.data.data;

      const headers = ["Date", "Type", "Description", "Paid By", "Amount"];
      const expenseRows = allExpenses.map((e: any) => {
        const payer = getMemberById(e.paid_by_member_id);
        return [
          new Date(e.date).toLocaleDateString(),
          "Expense",
          e.description,
          payer ? getMemberDisplayName(payer) : "Unknown",
          Number(e.amount).toFixed(2),
        ];
      });
      const settlementRows = allSettlements.map((s: any) => {
        const payer = getMemberById(s.paid_by_member_id);
        const receiver = getMemberById(s.paid_to_member_id);
        return [
          new Date(s.created_at).toLocaleDateString(),
          "Settlement",
          `${payer ? getMemberDisplayName(payer) : "Unknown"} paid ${receiver ? getMemberDisplayName(receiver) : "Unknown"}${s.note ? ` - ${s.note}` : ""}`,
          payer ? getMemberDisplayName(payer) : "Unknown",
          Number(s.amount).toFixed(2),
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
    } catch (error) {
      console.error('Failed to export CSV:', error);
    }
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
    <>
      <ReceiptDetailsSheet
        open={receiptSheetOpen}
        onOpenChange={setReceiptSheetOpen}
        receiptDetails={selectedReceiptDetails}
        transactionDate={selectedReceiptDate}
        transactionAmount={selectedReceiptAmount}
      />
      <Card>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Transactions</CardTitle>
        {(expensesPagination.totalItems > 0 || settlementsPagination.totalItems > 0) && (
          <Button variant="outline" size="sm" onClick={exportAllToCSV}>
            <Download className="w-4 h-4 mr-1" />
            Export CSV
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="expenses" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="expenses">Expenses ({expensesPagination.totalItems})</TabsTrigger>
            <TabsTrigger value="settlements">Settlements ({settlementsPagination.totalItems})</TabsTrigger>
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
                          {expense.category_name && (
                            <span 
                              className="px-2 py-0.5 rounded-full text-[10px] font-medium border"
                              style={{ 
                                borderColor: expense.category_color || 'currentColor', 
                                color: expense.category_color || 'currentColor' 
                              }}
                            >
                              {expense.category_name}
                            </span>
                          )}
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
                          ₹{Number(expense.amount).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1">
                          {expense.receipt_details && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-primary hover:text-primary hover:bg-primary/10"
                              onClick={() => {
                                setSelectedReceiptDetails(expense.receipt_details);
                                setSelectedReceiptDate(expense.date);
                                setSelectedReceiptAmount(expense.amount);
                                setReceiptSheetOpen(true);
                              }}
                            >
                              <Receipt className="w-4 h-4" />
                            </Button>
                          )}
                          {isCreator && (
                            <>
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
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Controls for Expenses */}
            {expensesPagination.totalItems > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-4 pt-3 border-t gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Show:</span>
                  <Select
                    value={String(itemsPerPage)}
                    onValueChange={(value) => {
                      setItemsPerPage(Number(value));
                      setExpensesPage(1);
                      setSettlementsPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[100px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">per page</span>
                </div>
                {expensesPagination.totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setExpensesPage(prev => Math.max(1, prev - 1))}
                      disabled={expensesPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </Button>
                    <div className="text-sm text-muted-foreground">
                      Page {expensesPagination.currentPage} of {expensesPagination.totalPages}
                      <span className="ml-2">({expensesPagination.totalItems} total)</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setExpensesPage(prev => Math.min(expensesPagination.totalPages, prev + 1))}
                      disabled={expensesPage === expensesPagination.totalPages}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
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
                          ₹{Number(settlement.amount).toFixed(2)}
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

            {/* Pagination Controls for Settlements */}
            {settlementsPagination.totalItems > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-4 pt-3 border-t gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Show:</span>
                  <Select
                    value={String(itemsPerPage)}
                    onValueChange={(value) => {
                      setItemsPerPage(Number(value));
                      setExpensesPage(1);
                      setSettlementsPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[100px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">per page</span>
                </div>
                {settlementsPagination.totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSettlementsPage(prev => Math.max(1, prev - 1))}
                      disabled={settlementsPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </Button>
                    <div className="text-sm text-muted-foreground">
                      Page {settlementsPagination.currentPage} of {settlementsPagination.totalPages}
                      <span className="ml-2">({settlementsPagination.totalItems} total)</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSettlementsPage(prev => Math.min(settlementsPagination.totalPages, prev + 1))}
                      disabled={settlementsPagination.totalPages === settlementsPage}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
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
    </>
  );
}
