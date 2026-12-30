import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Filter,
  Repeat,
  SlidersHorizontal,
  Receipt,
  Plus,
  Upload,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useExpenses, useCategories, useBankAccounts, Expense } from "@/hooks/useExpenses";
import { useRecurringExpenses, RecurringExpense } from "@/hooks/useRecurringExpenses";
import { useDeleteExpense } from "@/hooks/useExpenseActions";
import { EditExpenseModal } from "@/components/EditExpenseModal";
import { MoveToGroupModal } from "@/components/MoveToGroupModal";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import AdvancedFilters from "@/components/transactions/AdvancedFilters";
import BulkActionBar from "@/components/transactions/BulkActionBar";
import ImportExport from "@/components/transactions/ImportExport";
import { ReceiptDetailsSheet } from "@/components/transactions/ReceiptDetailsSheet";
import { format } from "date-fns";
import { toast } from "sonner";

type SortField = "date" | "amount" | "description";
type SortDirection = "asc" | "desc";
type TransactionFilter = "all" | "expense" | "income" | "recurring" | "normal";

interface CombinedTransaction {
  id: string;
  type: "expense" | "income" | "recurring_expense" | "recurring_income";
  amount: number;
  description: string | null;
  date: string;
  category_id: string | null;
  category_name: string | null;
  category_color: string | null;
  bank_account_id: string | null;
  bank_account_name: string | null;
  is_recurring: boolean;
  frequency?: string;
  original: Expense | RecurringExpense;
}



const Transactions = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransactionFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [editExpenseOpen, setEditExpenseOpen] = useState(false);
  const [moveToGroupOpen, setMoveToGroupOpen] = useState(false);
  const [expenseToMove, setExpenseToMove] = useState<{ id: string; description: string | null; amount: number } | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [advancedFilterParams, setAdvancedFilterParams] = useState<any>({});
  const [advancedFilterResults, setAdvancedFilterResults] = useState<Expense[]>([]);
  const [advancedFilterLoading, setAdvancedFilterLoading] = useState(false);
  const [isUsingAdvancedFilters, setIsUsingAdvancedFilters] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<CombinedTransaction | null>(null);
  const [receiptSheetOpen, setReceiptSheetOpen] = useState(false);
  const [selectedReceiptDetails, setSelectedReceiptDetails] = useState<any>(null);
  const [selectedReceiptDate, setSelectedReceiptDate] = useState<string | undefined>();
  const [selectedReceiptAmount, setSelectedReceiptAmount] = useState<number | undefined>();

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const { data: expenses = [], isLoading: expensesLoading } = useExpenses();
  const { data: recurringExpenses = [], isLoading: recurringLoading } = useRecurringExpenses();
  const { data: categories = [] } = useCategories();
  const { data: bankAccounts = [] } = useBankAccounts();
  const deleteExpense = useDeleteExpense();

  // Fetch from backend when advanced filters are applied
  useEffect(() => {
    const fetchAdvancedFilterResults = async () => {
      // Only fetch if we have advanced filter params
      if (Object.keys(advancedFilterParams).length === 0) {
        setIsUsingAdvancedFilters(false);
        setAdvancedFilterResults([]);
        return;
      }

      setAdvancedFilterLoading(true);
      setIsUsingAdvancedFilters(true);
      try {
        const token = localStorage.getItem('accessToken');
        const queryParams = new URLSearchParams(advancedFilterParams).toString();
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/expenses/search?${queryParams}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch filtered expenses');
        }

        const result = await response.json();
        setAdvancedFilterResults(result.data || []);
      } catch (error: any) {
        toast.error(error.message || 'Failed to apply advanced filters');
        setAdvancedFilterResults([]);
      } finally {
        setAdvancedFilterLoading(false);
      }
    };

    fetchAdvancedFilterResults();
  }, [advancedFilterParams]);

  // Combine all transactions
  const combinedTransactions = useMemo<CombinedTransaction[]>(() => {
    const transactions: CombinedTransaction[] = [];

    // If using advanced filters, use the filtered results from backend
    const expensesToUse = isUsingAdvancedFilters ? advancedFilterResults : expenses;

    // Add regular expenses
    expensesToUse.forEach((exp) => {
      const category = categories.find((c) => c.id === exp.category_id);
      const account = bankAccounts.find((a) => a.id === exp.bank_account_id);
      transactions.push({
        id: exp.id,
        type: (exp.type === 'income' ? 'income' : 'expense') as "expense" | "income",
        amount: Number(exp.amount),
        description: exp.description,
        date: exp.date || exp.created_at || "",
        category_id: exp.category_id,
        category_name: category?.name || exp.categories?.name || null,
        category_color: category?.color || exp.categories?.color || null,
        bank_account_id: exp.bank_account_id,
        bank_account_name: account?.name || exp.bank_accounts?.name || null,
        is_recurring: exp.is_recurring || false,
        original: exp,
      });
    });

    // Only add recurring expenses if NOT using advanced filters (backend only returns regular expenses)
    if (!isUsingAdvancedFilters) {
      recurringExpenses.forEach((rec) => {
        transactions.push({
          id: rec.id,
          type: rec.type === "income" ? "recurring_income" : "recurring_expense",
          amount: Number(rec.amount),
          description: rec.description,
          date: rec.next_due_date,
          category_id: rec.category_id,
          category_name: rec.categories?.name || null,
          category_color: rec.categories?.color || null,
          bank_account_id: rec.bank_account_id,
          bank_account_name: rec.bank_accounts?.name || null,
          is_recurring: true,
          frequency: rec.frequency,
          original: rec,
        });
      });
    }

    return transactions;
  }, [expenses, recurringExpenses, categories, bankAccounts, isUsingAdvancedFilters, advancedFilterResults]);

  // Filter transactions (skip local filtering if using advanced filters from backend)
  const filteredTransactions = useMemo(() => {
    // If using advanced filters, the backend already filtered, so just apply type filter
    if (isUsingAdvancedFilters) {
      return combinedTransactions.filter((tx) => {
        // Only apply type filter for recurring vs normal (backend doesn't handle this)
        if (typeFilter === "recurring" && !tx.is_recurring) return false;
        if (typeFilter === "normal" && tx.is_recurring) return false;
        return true;
      });
    }

    // Otherwise use local filtering
    return combinedTransactions.filter((tx) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesDescription = tx.description?.toLowerCase().includes(query);
        const matchesCategory = tx.category_name?.toLowerCase().includes(query);
        const matchesAccount = tx.bank_account_name?.toLowerCase().includes(query);
        if (!matchesDescription && !matchesCategory && !matchesAccount) return false;
      }

      // Type filter
      if (typeFilter !== "all") {
        if (typeFilter === "expense" && tx.type !== "expense" && tx.type !== "recurring_expense") return false;
        if (typeFilter === "income" && tx.type !== "recurring_income" && tx.type !== "income") return false;
        if (typeFilter === "recurring" && !tx.is_recurring) return false;
        if (typeFilter === "normal" && tx.is_recurring) return false;
      }

      // Category filter
      if (categoryFilter !== "all" && tx.category_id !== categoryFilter) return false;

      // Account filter
      if (accountFilter !== "all" && tx.bank_account_id !== accountFilter) return false;

      return true;
    });
  }, [combinedTransactions, searchQuery, typeFilter, categoryFilter, accountFilter, isUsingAdvancedFilters]);

  // Sort transactions
  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "date":
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case "amount":
          comparison = a.amount - b.amount;
          break;
        case "description":
          comparison = (a.description || "").localeCompare(b.description || "");
          break;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [filteredTransactions, sortField, sortDirection]);

  // Paginate
  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage);
  const paginatedTransactions = sortedTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
    setCurrentPage(1);
  };

  const handleDeleteClick = (transaction: CombinedTransaction) => {
    setTransactionToDelete(transaction);
    setDeleteDialogOpen(true);
  };

  const handleDeleteExpense = async () => {
    if (!transactionToDelete) return;
    try {
      await deleteExpense.mutateAsync(transactionToDelete.id);
      toast.success("Transaction deleted");
      setDeleteDialogOpen(false);
      setTransactionToDelete(null);
    } catch {
      toast.error("Failed to delete transaction");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4" />;
    return sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  const frequencyLabel: Record<string, string> = {
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    weekdays_5: "Mon-Fri",
    weekdays_6: "Mon-Sat",
  };

  return (
    <AppSidebar>
      {/* Header */}
      <header className="glass border-b border-border safe-top">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
          <div>
            <h1 className="font-display text-responsive-xl font-bold text-foreground">Transactions</h1>
            <p className="text-responsive-xs text-muted-foreground">
              {sortedTransactions.length} transaction(s)
            </p>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
            <div className="hidden lg:flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
            </div>
            <ImportExport onSuccess={() => window.location.reload()} />
            <Button
              variant="outline"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="gap-2 whitespace-nowrap rounded-full hover:scale-95 transition-transform"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">{showAdvancedFilters ? 'Hide' : 'Advanced'}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 space-y-4 overflow-auto pb-20 md:pb-6">
        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <AdvancedFilters
            onFilterChange={(filters) => {
              setAdvancedFilterParams(filters);
              setCurrentPage(1);
            }}
            onClose={() => setShowAdvancedFilters(false)}
          />
        )}

        {/* Receipt Details Sheet */}
        <ReceiptDetailsSheet
          open={receiptSheetOpen}
          onOpenChange={setReceiptSheetOpen}
          receiptDetails={selectedReceiptDetails}
          transactionDate={selectedReceiptDate}
          transactionAmount={selectedReceiptAmount}
        />

        {/* Filters */}
        <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/5 rounded-[24px] touch-manipulation p-4">
          <div className="space-y-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9"
                />
              </div>

              {/* Filters Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Select
                  value={typeFilter}
                  onValueChange={(v) => {
                    setTypeFilter(v as TransactionFilter);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="text-xs sm:text-sm">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="expense">Expenses</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="recurring">Recurring</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={categoryFilter}
                  onValueChange={(v) => {
                    setCategoryFilter(v);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="text-xs sm:text-sm">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={accountFilter}
                  onValueChange={(v) => {
                    setAccountFilter(v);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="text-xs sm:text-sm">
                    <SelectValue placeholder="Account" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    {bankAccounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {(typeFilter !== "all" || categoryFilter !== "all" || accountFilter !== "all" || searchQuery) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setTypeFilter("all");
                      setCategoryFilter("all");
                      setAccountFilter("all");
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    className="text-xs sm:text-sm"
                  >
                    Clear
                  </Button>
                )}
              </div>
          </div>
        </div>

        {/* Transactions */}
        {expensesLoading || recurringLoading || advancedFilterLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading...</div>
        ) : paginatedTransactions.length === 0 ? (
          // Check if filters are active
          searchQuery || typeFilter !== "all" || categoryFilter !== "all" || accountFilter !== "all" || isUsingAdvancedFilters ? (
            <EmptyState
              icon={<Search className="w-16 h-16" />}
              title="No Results Found"
              description="Try adjusting your filters or search query to find transactions."
              action={{
                label: "Clear All Filters",
                onClick: () => {
                  setSearchQuery("");
                  setTypeFilter("all");
                  setCategoryFilter("all");
                  setAccountFilter("all");
                  setAdvancedFilterParams({});
                  setIsUsingAdvancedFilters(false);
                },
              }}
            />
          ) : (
            <EmptyState
              icon={<Receipt className="w-16 h-16" />}
              title="No Transactions Yet"
              description="Start tracking your expenses and income.  Add your first transaction to see it here."
              action={{
                label: "Add Transaction",
                onClick: () => navigate('/dashboard'),
                icon: <Plus />,
              }}
              tip="💡 You can also import transactions from CSV or use voice input from the dashboard"
            />
          )
        ) : (
          <>
            {/* Responsive Table */}
            <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/5 rounded-[24px] overflow-hidden">
              <div className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectedIds.length === paginatedTransactions.length && paginatedTransactions.length > 0}
                            onCheckedChange={(checked) => {
                              setSelectedIds(checked ? paginatedTransactions.map(tx => tx.id) : []);
                            }}
                          />
                        </TableHead>
                        <TableHead>
                          <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => handleSort("date")}>
                            Date {getSortIcon("date")}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => handleSort("description")}>
                            Description {getSortIcon("description")}
                          </Button>
                        </TableHead>
                        <TableHead className="hidden md:table-cell">Category</TableHead>
                        <TableHead className="hidden lg:table-cell">Account</TableHead>
                        <TableHead>
                          <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => handleSort("amount")}>
                            Amount {getSortIcon("amount")}
                          </Button>
                        </TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedTransactions.map((tx) => (
                        <>
                          <TableRow key={`${tx.type}-${tx.id}`} className="cursor-pointer" onClick={() => setExpandedRow(expandedRow === tx.id ? null : tx.id)}>
                            <TableCell onClick={(e) => e.stopPropagation()}>
                              <Checkbox
                                checked={selectedIds.includes(tx.id)}
                                onCheckedChange={(checked) => {
                                  setSelectedIds(checked ? [...selectedIds, tx.id] : selectedIds.filter(id => id !== tx.id));
                                }}
                              />
                            </TableCell>
                            <TableCell className="font-medium text-xs sm:text-sm">
                              <div className="hidden sm:block">{tx.date ? format(new Date(tx.date), "MMM d, yyyy") : "N/A"}</div>
                              <div className="sm:hidden">{tx.date ? format(new Date(tx.date), "MMM d") : "N/A"}</div>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-[120px] sm:max-w-none">
                                <p className="font-medium text-xs sm:text-sm truncate">{tx.description || "No description"}</p>
                                {tx.is_recurring && (
                                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                    <Repeat className="h-3 w-3" />
                                    <span className="hidden sm:inline">{tx.frequency ? frequencyLabel[tx.frequency] : "Recurring"}</span>
                                  </p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              {tx.category_name ? (
                                <Badge variant="outline" className="text-xs" style={{ borderColor: tx.category_color || undefined, color: tx.category_color || undefined }}>
                                  {tx.category_name}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-xs">-</span>
                              )}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell text-xs">{tx.bank_account_name || "-"}</TableCell>
                            <TableCell>
                              <span className={`font-semibold text-xs sm:text-sm ${(tx.type === "recurring_income" || tx.type === "income") ? "text-success" : ""}`}>
                                {(tx.type === "recurring_income" || tx.type === "income") ? "+" : "-"}₹{tx.amount.toLocaleString()}
                              </span>
                            </TableCell>
                            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                              {(tx.type === "expense" || tx.type === "income") && (
                                <div className="flex justify-end gap-1">
                                  {tx.original?.receipt_details && (
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10" onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedReceiptDetails(
                                        typeof tx.original.receipt_details === 'string'
                                          ? JSON.parse(tx.original.receipt_details)
                                          : tx.original.receipt_details
                                      );
                                      setSelectedReceiptDate(tx.date);
                                      setSelectedReceiptAmount(tx.amount);
                                      setReceiptSheetOpen(true);
                                    }}>
                                      <Receipt className="h-3 w-3 sm:h-4 sm:w-4" />
                                    </Button>
                                  )}
                                  {tx.type === 'expense' && !(tx.original as any)?.group_expense_id && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                      title="Split in Group"
                                      onClick={() => {
                                        setExpenseToMove({
                                          id: tx.id,
                                          description: tx.description,
                                          amount: tx.amount,
                                        });
                                        setMoveToGroupOpen(true);
                                      }}
                                    >
                                      <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                                    </Button>
                                  )}
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedExpense(tx.original as Expense); setEditExpenseOpen(true); }}>
                                    <Edit2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteClick(tx)}>
                                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                                  </Button>
                                </div>
                              )}
                              {/* Note: Recurring transactions are managed in the Recurring page */}
                            </TableCell>
                          </TableRow>
                          {/* Expanded Row for Mobile */}
                          {expandedRow === tx.id && (
                            <TableRow className="md:hidden bg-secondary/30">
                              <TableCell colSpan={7} className="p-3">
                                <div className="space-y-2 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Category:</span>
                                    <span>{tx.category_name || "-"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Account:</span>
                                    <span>{tx.bank_account_name || "-"}</span>
                                  </div>
                                  {tx.is_recurring && (
                                    <div className="flex justify-between">
                                      <span className="text-muted-foreground">Frequency:</span>
                                      <span>{tx.frequency ? frequencyLabel[tx.frequency] : "Recurring"}</span>
                                    </div>
                                  )}
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Type:</span>
                                    <span>{(tx.type === "recurring_income" || tx.type === "income") ? "Income" : "Expense"}</span>
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            {/* Pagination */}
            {sortedTransactions.length > 0 && (
              <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/5 rounded-[24px] overflow-hidden mt-4">
                <div className="p-3">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm text-muted-foreground">Show:</span>
                      <Select
                        value={String(itemsPerPage)}
                        onValueChange={(value) => {
                          setItemsPerPage(Number(value));
                          setCurrentPage(1);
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
                      <span className="text-xs sm:text-sm text-muted-foreground">per page</span>
                    </div>
                    {totalPages > 1 && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm text-muted-foreground">
                          Page {currentPage} of {totalPages}
                        </span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                            <ChevronLeft className="h-4 w-4" />
                            <span className="hidden sm:inline">Previous</span>
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <BulkActionBar
          selectedIds={selectedIds}
          categories={categories}
          onClearSelection={() => setSelectedIds([])}
          onSuccess={() => {
            setSelectedIds([]);
            window.location.reload();
          }}
        />
      )}

      {/* Modals */}
      <EditExpenseModal
        open={editExpenseOpen}
        onOpenChange={setEditExpenseOpen}
        expense={selectedExpense}
      />

      <MoveToGroupModal
        open={moveToGroupOpen}
        onOpenChange={setMoveToGroupOpen}
        expense={expenseToMove}
      />

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteExpense}
        title="Delete Transaction?"
        description="This will permanently delete:"
        itemName={transactionToDelete ? `"${transactionToDelete.description || 'Transaction'}" - ₹${transactionToDelete.amount.toLocaleString()}` : ""}
        isLoading={deleteExpense.isPending}
      />
    </AppSidebar>
  );
};

export default Transactions;