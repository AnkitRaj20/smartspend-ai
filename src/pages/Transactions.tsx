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
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useExpenses, useCategories, useBankAccounts, Expense } from "@/hooks/useExpenses";
import { useRecurringExpenses, RecurringExpense } from "@/hooks/useRecurringExpenses";
import { useDeleteExpense } from "@/hooks/useExpenseActions";
import { EditExpenseModal } from "@/components/EditExpenseModal";
import { AppSidebar } from "@/components/layout/AppSidebar";
import AdvancedFilters from "@/components/transactions/AdvancedFilters";
import BulkActionBar from "@/components/transactions/BulkActionBar";
import ImportExport from "@/components/transactions/ImportExport";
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

const ITEMS_PER_PAGE = 10;

const Transactions = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransactionFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [editExpenseOpen, setEditExpenseOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [advancedFilterParams, setAdvancedFilterParams] = useState<any>({});
  const [advancedFilterResults, setAdvancedFilterResults] = useState<Expense[]>([]);
  const [advancedFilterLoading, setAdvancedFilterLoading] = useState(false);
  const [isUsingAdvancedFilters, setIsUsingAdvancedFilters] = useState(false);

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
        type: "expense",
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
        if (typeFilter === "income" && tx.type !== "recurring_income") return false;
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
  const totalPages = Math.ceil(sortedTransactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = sortedTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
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

  const handleDeleteExpense = async (id: string) => {
    try {
      await deleteExpense.mutateAsync(id);
      toast.success("Transaction deleted");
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
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">All Transactions</h1>
            <p className="text-sm text-muted-foreground">
              View and manage all your transactions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ImportExport onSuccess={() => window.location.reload()} />
            <Button
              variant="outline"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {showAdvancedFilters ? 'Hide' : 'Advanced'} Filters
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 space-y-6 overflow-auto">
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
        {/* Filters */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div className="relative lg:col-span-2">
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

              {/* Type Filter */}
              <Select
                value={typeFilter}
                onValueChange={(v) => {
                  setTypeFilter(v as TransactionFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="expense">Expenses</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="recurring">Recurring Only</SelectItem>
                  <SelectItem value="normal">Normal Only</SelectItem>
                </SelectContent>
              </Select>

              {/* Category Filter */}
              <Select
                value={categoryFilter}
                onValueChange={(v) => {
                  setCategoryFilter(v);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Account Filter */}
              <Select
                value={accountFilter}
                onValueChange={(v) => {
                  setAccountFilter(v);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Accounts</SelectItem>
                  {bankAccounts.map((acc) => (
                    <SelectItem key={acc.id} value={acc.id}>
                      {acc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Active Filters Summary */}
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-sm text-muted-foreground">
                Showing {sortedTransactions.length} transaction(s)
              </span>
              {(typeFilter !== "all" || categoryFilter !== "all" || accountFilter !== "all" || searchQuery) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setTypeFilter("all");
                    setCategoryFilter("all");
                    setAccountFilter("all");
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table */}
        <Card>
          <CardContent className="p-0">
            {expensesLoading || recurringLoading || advancedFilterLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading transactions...</div>
            ) : paginatedTransactions.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No transactions found. Try adjusting your filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedIds.length === paginatedTransactions.length && paginatedTransactions.length > 0}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedIds(paginatedTransactions.map(tx => tx.id));
                            } else {
                              setSelectedIds([]);
                            }
                          }}
                        />
                      </TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1"
                          onClick={() => handleSort("date")}
                        >
                          Date
                          {getSortIcon("date")}
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1"
                          onClick={() => handleSort("description")}
                        >
                          Description
                          {getSortIcon("description")}
                        </Button>
                      </TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1"
                          onClick={() => handleSort("amount")}
                        >
                          Amount
                          {getSortIcon("amount")}
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedTransactions.map((tx) => (
                      <TableRow key={`${tx.type}-${tx.id}`}>
                        <TableCell>
                          <Checkbox
                            checked={selectedIds.includes(tx.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedIds([...selectedIds, tx.id]);
                              } else {
                                setSelectedIds(selectedIds.filter(id => id !== tx.id));
                              }
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {tx.date ? format(new Date(tx.date), "MMM d, yyyy") : "N/A"}
                        </TableCell>
                        <TableCell>{tx.description || "No description"}</TableCell>
                        <TableCell>
                          {tx.category_name ? (
                            <Badge
                              variant="outline"
                              style={{
                                borderColor: tx.category_color || undefined,
                                color: tx.category_color || undefined,
                              }}
                            >
                              {tx.category_name}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {tx.bank_account_name || <span className="text-muted-foreground">-</span>}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {tx.type === "recurring_income" && (
                              <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                                Income
                              </Badge>
                            )}
                            {(tx.type === "expense" || tx.type === "recurring_expense") && (
                              <Badge variant="secondary">Expense</Badge>
                            )}
                            {tx.is_recurring && (
                              <Badge variant="outline" className="gap-1">
                                <Repeat className="h-3 w-3" />
                                {tx.frequency ? frequencyLabel[tx.frequency] || tx.frequency : "Recurring"}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`font-semibold ${tx.type === "recurring_income" ? "text-green-600" : ""
                              }`}
                          >
                            {tx.type === "recurring_income" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            {tx.type === "expense" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setSelectedExpense(tx.original as Expense);
                                    setEditExpenseOpen(true);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteExpense(tx.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-border">
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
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
    </AppSidebar>
  );
};

export default Transactions;