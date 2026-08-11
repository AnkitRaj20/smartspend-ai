import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Target,
  CreditCard,
  ShoppingCart,
  Home,
  Car,
  Utensils,
  Bell,
  Folder,
  Edit2,
  Landmark,
  BadgeCheck,
  Receipt,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useExpenses, useCurrentMonthExpenses, useCategories, useBudgetLimits, useBankAccounts, Expense } from "@/hooks/useExpenses";
import { AddExpenseModal } from "@/components/AddExpenseModal";
import { AddRecurringExpenseModal } from "@/components/AddRecurringExpenseModal";
import { RecurringExpensesList } from "@/components/RecurringExpensesList";
import { VoiceExpenseInput } from "@/components/VoiceExpenseInput";
import { EditBudgetModal } from "@/components/EditBudgetModal";
import { EditExpenseModal } from "@/components/EditExpenseModal";
import { ManageAccountsModal } from "@/components/ManageAccountsModal";
import { ExpenseAnalytics } from "@/components/ExpenseAnalytics";
import { AIInsights } from "@/components/AIInsights";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { ReceiptDetailsSheet } from "@/components/transactions/ReceiptDetailsSheet";

const iconMap: Record<string, React.ElementType> = {
  folder: Folder,
  shopping: ShoppingCart,
  home: Home,
  car: Car,
  utensils: Utensils,
  creditcard: CreditCard,
};

const Dashboard = () => {
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [addRecurringOpen, setAddRecurringOpen] = useState(false);
  const [editBudgetOpen, setEditBudgetOpen] = useState(false);
  const [editExpenseOpen, setEditExpenseOpen] = useState(false);
  const [manageAccountsOpen, setManageAccountsOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  
  const [receiptSheetOpen, setReceiptSheetOpen] = useState(false);
  const [selectedReceiptDetails, setSelectedReceiptDetails] = useState<any>(null);
  const [selectedReceiptDate, setSelectedReceiptDate] = useState<string | undefined>();
  const [selectedReceiptAmount, setSelectedReceiptAmount] = useState<number | undefined>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const { data: expenses = [], isLoading: expensesLoading } = useExpenses();
  const { data: currentMonthExpenses = [] } = useCurrentMonthExpenses();
  const { data: categories = [] } = useCategories();
  const { data: budgetLimits } = useBudgetLimits();
  const { data: bankAccounts = [] } = useBankAccounts();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate("/login");
      } else {
        const pendingCode = localStorage.getItem('pendingJoinInviteCode');
        if (pendingCode) {
          localStorage.removeItem('pendingJoinInviteCode');
          navigate(`/groups/join/${pendingCode}`);
        }
      }
    }
  }, [user, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  // Calculate totals using current month expenses for budget (exclude income)
  const monthlyExpenses = currentMonthExpenses.filter(exp => !exp.type || exp.type === 'expense');
  const monthlySpent = monthlyExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const totalSpent = expenses.filter(exp => !exp.type || exp.type === 'expense').reduce((sum, exp) => sum + Number(exp.amount), 0);
  const monthlyLimit = budgetLimits?.monthly_limit || 4000;
  const budgetLeft = monthlyLimit - monthlySpent;
  const budgetPercent = Math.min((monthlySpent / monthlyLimit) * 100, 100);
  const totalBalance = bankAccounts.reduce((sum, acc) => sum + Number(acc.current_balance || 0), 0);

  // Category breakdown using current month expenses (exclude income)
  const categoryTotals = monthlyExpenses.reduce((acc, exp) => {
    const catId = exp.category_id || "uncategorized";
    acc[catId] = (acc[catId] || 0) + Number(exp.amount);
    return acc;
  }, {} as Record<string, number>);

  const categoryBreakdown = categories.map((cat) => ({
    name: cat.name,
    amount: categoryTotals[cat.id] || 0,
    percent: monthlySpent > 0 ? Math.round(((categoryTotals[cat.id] || 0) / monthlySpent) * 100) : 0,
    color: cat.color || "#10b981",
  })).filter(c => c.amount > 0).slice(0, 5);

  const stats = [
    {
      label: "This Month",
      value: `₹${monthlySpent.toFixed(2)}`,
      change: "-",
      positive: true,
      icon: TrendingDown,
    },
    {
      label: "Budget Left",
      value: `₹${budgetLeft.toFixed(2)}`,
      change: `${(100 - budgetPercent).toFixed(0)}%`,
      positive: budgetLeft > 0,
      icon: Target,
    },
    {
      label: "Total Balance",
      value: `₹${totalBalance.toFixed(2)}`,
      change: "-",
      positive: true,
      icon: TrendingUp,
    },
    {
      label: "Transactions",
      value: currentMonthExpenses.length.toString(),
      change: "-",
      positive: true,
      icon: PiggyBank,
    },
  ];

  const recentTransactions = expenses.slice(0, 5).map((exp) => {
    const category = categories.find((c) => c.id === exp.category_id);
    const IconComponent = iconMap[category?.icon?.toLowerCase() || "folder"] || Folder;
    return {
      id: exp.id,
      category: category?.name || "Uncategorized",
      icon: IconComponent,
      amount: -Number(exp.amount),
      date: exp.date ? new Date(exp.date).toLocaleDateString() : "N/A",
      description: exp.description,
    };
  });

  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <AppSidebar>
      {/* Header */}
      <header className="bg-white/80 dark:bg-[#0A0A0A]/80 backdrop-blur-md border-b border-black/5 dark:border-white/10 safe-top">
        <div className="flex items-center justify-between px-6 py-5 container-mobile max-w-7xl mx-auto">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-black dark:text-white" style={{ letterSpacing: "-0.03em" }}>
              Overview
            </h1>
            <p className="text-sm text-black/60 dark:text-white/60 mt-1">
              Welcome back {user?.full_name ? `, ${user.full_name}` : ""}!
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
            </div>
            <Button
              variant="primary-action"
              onClick={() => setAddExpenseOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Expense</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-6 space-y-8 overflow-auto pb-24 md:pb-8 bg-[#F5F5F5] dark:bg-[#0A0A0A]">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-7xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white dark:bg-[#111111] rounded-[24px] p-6 border border-black/5 dark:border-white/10 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/10 flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-black dark:text-white" />
                  </div>
                  {stat.change !== "-" && (
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${stat.positive ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-red-500/10 text-red-600 dark:text-red-400"
                        }`}
                    >
                      {stat.change}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-semibold tracking-tight text-black dark:text-white">
                  {stat.value}
                </p>
                <p className="text-sm text-black/60 dark:text-white/60 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Budget Progress */}
        <div className="bg-white dark:bg-[#111111] rounded-[24px] p-6 sm:p-8 border border-black/5 dark:border-white/10 shadow-sm max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium tracking-tight text-black dark:text-white">Monthly Budget ({currentMonth})</h2>
            <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-black/60 dark:text-white/60 transition-colors" onClick={() => setEditBudgetOpen(true)}>
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-black/60 dark:text-white/60">
                ₹{monthlySpent.toFixed(2)} of ₹{monthlyLimit.toFixed(2)} spent
              </span>
              <span className="text-sm font-semibold text-black dark:text-white">{budgetPercent.toFixed(0)}%</span>
            </div>
            <div className="h-4 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${budgetPercent > 80 ? "bg-red-500" : budgetPercent > 60 ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
            <p className="text-sm text-black/60 dark:text-white/60 mt-3">
              {budgetLeft > 0
                ? `₹${budgetLeft.toFixed(2)} remaining this month.`
                : "You've exceeded your budget!"}
            </p>
          </div>
        </div>

        {/* Bank Accounts */}
        <div className="bg-white dark:bg-[#111111] rounded-[24px] p-6 sm:p-8 border border-black/5 dark:border-white/10 shadow-sm max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium tracking-tight text-black dark:text-white">Bank Accounts</h2>
            <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-black/60 dark:text-white/60 transition-colors" onClick={() => setManageAccountsOpen(true)}>
              <Landmark className="w-4 h-4 " />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bankAccounts.map((acc) => (
              <div key={acc.id} className="p-5 rounded-2xl bg-[#F5F5F5] dark:bg-white/[0.03] border border-black/5 dark:border-white/10 hover:border-black/10 dark:hover:border-white/20 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <p className="font-medium text-black dark:text-white">{acc.name}</p>
                  {acc.is_primary && (
                    <BadgeCheck className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
                <p className="text-2xl font-semibold tracking-tight text-black dark:text-white">
                  ₹{Number(acc.current_balance || 0).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Expense Analytics */}
        <div className="max-w-7xl mx-auto">
          <ExpenseAnalytics />
        </div>

        {/* Recurring Expenses */}
        <div className="max-w-7xl mx-auto">
          <RecurringExpensesList onAddNew={() => setAddRecurringOpen(true)} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
          {/* Recent Transactions */}
          <div className="bg-white dark:bg-[#111111] rounded-[24px] p-6 sm:p-8 border border-black/5 dark:border-white/10 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-medium tracking-tight text-black dark:text-white">Recent Transactions</h2>
              <Link to="/transactions">
                <button className="text-sm font-medium text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors">View All</button>
              </Link>
            </div>
            <div className="space-y-3">
              {expensesLoading ? (
                <p className="text-sm text-black/60 dark:text-white/60">Loading...</p>
              ) : recentTransactions.length === 0 ? (
                <p className="text-sm text-black/60 dark:text-white/60">No transactions yet. Add your first expense!</p>
              ) : (
                recentTransactions.map((tx, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-[#F5F5F5] dark:hover:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => {
                      const exp = expenses.find((e) => e.id === tx.id);
                      if (exp) {
                        setSelectedExpense(exp);
                        setEditExpenseOpen(true);
                      }
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center">
                        <tx.icon className="w-5 h-5 text-black/60 dark:text-white/60" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-black dark:text-white">
                          {tx.description || tx.category}
                        </p>
                        <p className="text-xs text-black/50 dark:text-white/50 mt-0.5">{tx.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {expenses.find((e) => e.id === tx.id)?.receipt_details && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10" 
                          onClick={(e) => {
                            e.stopPropagation();
                            const exp = expenses.find((e) => e.id === tx.id);
                            if (exp) {
                              setSelectedReceiptDetails(
                                typeof exp.receipt_details === 'string'
                                  ? JSON.parse(exp.receipt_details)
                                  : exp.receipt_details
                              );
                              setSelectedReceiptDate(exp.date);
                              setSelectedReceiptAmount(Number(exp.amount));
                              setReceiptSheetOpen(true);
                            }
                          }}
                        >
                          <Receipt className="h-4 w-4" />
                        </Button>
                      )}
                      <span className="font-semibold text-black dark:text-white">
                        ₹{Math.abs(tx.amount).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white dark:bg-[#111111] rounded-[24px] p-6 sm:p-8 border border-black/5 dark:border-white/10 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-medium tracking-tight text-black dark:text-white">Spending by Category</h2>
            </div>
            <div className="space-y-5">
              {categoryBreakdown.length === 0 ? (
                <p className="text-sm text-black/60 dark:text-white/60">No category data yet.</p>
              ) : (
                categoryBreakdown.map((cat, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-black dark:text-white">{cat.name}</span>
                      <span className="text-sm text-black/60 dark:text-white/60">
                        {cat.percent}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Voice Quick Add */}
        <div className="bg-emerald-600 dark:bg-[#111111] rounded-[24px] p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow border border-transparent dark:border-white/10 max-w-7xl mx-auto relative overflow-hidden text-white">
          <div className="absolute inset-0 bg-[url('https://d8j0ntlcm91z4.cloudfront.net/noise.png')] opacity-10 pointer-events-none mix-blend-overlay"></div>
          <div className="relative z-10 mb-6">
            <h3 className="text-2xl tracking-tight font-medium mb-1">
              Quick Add Expense
            </h3>
            <p className="text-emerald-100 text-sm">
              Speak or type naturally: "800 petrol from HDFC yesterday"
            </p>
          </div>
          <div className="relative z-10 bg-white/10 dark:bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-2">
            <VoiceExpenseInput />
          </div>
        </div>
      </main>

      {/* Modals */}
      <AddExpenseModal open={addExpenseOpen} onOpenChange={setAddExpenseOpen} />
      <AddRecurringExpenseModal open={addRecurringOpen} onOpenChange={setAddRecurringOpen} />
      <EditBudgetModal open={editBudgetOpen} onOpenChange={setEditBudgetOpen} />
      <EditExpenseModal
        open={editExpenseOpen}
        onOpenChange={setEditExpenseOpen}
        expense={selectedExpense}
      />
      <ManageAccountsModal
        open={manageAccountsOpen}
        onOpenChange={setManageAccountsOpen}
      />
      
      <ReceiptDetailsSheet
        open={receiptSheetOpen}
        onOpenChange={setReceiptSheetOpen}
        receiptDetails={selectedReceiptDetails}
        transactionDate={selectedReceiptDate}
        transactionAmount={selectedReceiptAmount}
      />
    </AppSidebar>
  );
};

export default Dashboard;
