import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Wallet,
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
  Settings,
  LogOut,
  Menu,
  X,
  Folder,
  Repeat,
  Edit2,
  Building2,
  BarChart3,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useExpenses, useCategories, useBudgetLimits, useBankAccounts, Expense } from "@/hooks/useExpenses";
import { AddExpenseModal } from "@/components/AddExpenseModal";
import { AddRecurringExpenseModal } from "@/components/AddRecurringExpenseModal";
import { RecurringExpensesList } from "@/components/RecurringExpensesList";
import { VoiceExpenseInput } from "@/components/VoiceExpenseInput";
import { EditBudgetModal } from "@/components/EditBudgetModal";
import { EditExpenseModal } from "@/components/EditExpenseModal";
import { ManageAccountsModal } from "@/components/ManageAccountsModal";
import { ExpenseAnalytics } from "@/components/ExpenseAnalytics";

const iconMap: Record<string, React.ElementType> = {
  folder: Folder,
  shopping: ShoppingCart,
  home: Home,
  car: Car,
  utensils: Utensils,
  creditcard: CreditCard,
};

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [addRecurringOpen, setAddRecurringOpen] = useState(false);
  const [editBudgetOpen, setEditBudgetOpen] = useState(false);
  const [editExpenseOpen, setEditExpenseOpen] = useState(false);
  const [manageAccountsOpen, setManageAccountsOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const { data: expenses = [], isLoading: expensesLoading } = useExpenses();
  const { data: categories = [] } = useCategories();
  const { data: budgetLimits } = useBudgetLimits();
  const { data: bankAccounts = [] } = useBankAccounts();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  // Calculate totals
  const totalSpent = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const monthlyLimit = budgetLimits?.monthly_limit || 4000;
  const budgetLeft = monthlyLimit - totalSpent;
  const budgetPercent = Math.min((totalSpent / monthlyLimit) * 100, 100);
  const totalBalance = bankAccounts.reduce((sum, acc) => sum + Number(acc.current_balance || 0), 0);

  // Category breakdown
  const categoryTotals = expenses.reduce((acc, exp) => {
    const catId = exp.category_id || "uncategorized";
    acc[catId] = (acc[catId] || 0) + Number(exp.amount);
    return acc;
  }, {} as Record<string, number>);

  const categoryBreakdown = categories.map((cat) => ({
    name: cat.name,
    amount: categoryTotals[cat.id] || 0,
    percent: totalSpent > 0 ? Math.round(((categoryTotals[cat.id] || 0) / totalSpent) * 100) : 0,
    color: cat.color || "#10b981",
  })).filter(c => c.amount > 0).slice(0, 5);

  const stats = [
    {
      label: "Total Spent",
      value: `$${totalSpent.toFixed(2)}`,
      change: "-",
      positive: true,
      icon: TrendingDown,
    },
    {
      label: "Budget Left",
      value: `$${budgetLeft.toFixed(2)}`,
      change: `${(100 - budgetPercent).toFixed(0)}%`,
      positive: budgetLeft > 0,
      icon: Target,
    },
    {
      label: "Total Balance",
      value: `$${totalBalance.toFixed(2)}`,
      change: "-",
      positive: true,
      icon: TrendingUp,
    },
    {
      label: "Transactions",
      value: expenses.length.toString(),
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

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 lg:translate-x-0 lg:static ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl text-foreground">
                Spend<span className="text-gradient">Wise</span>
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            <NavItem icon={Home} label="Dashboard" active href="/dashboard" />
            <NavItem icon={CreditCard} label="Transactions" href="/transactions" />
            <NavItem icon={Users} label="Groups" href="/groups" />
            <NavItem icon={BarChart3} label="Analytics" href="/dashboard" />
            <NavItem icon={Repeat} label="Recurring" href="/dashboard" />
            <NavItem icon={TrendingUp} label="Investments" href="/dashboard" />
            <NavItem icon={Target} label="Budgets" href="/dashboard" />
            <NavItem icon={Bell} label="Alerts" href="/dashboard" />
          </nav>

          {/* Bottom */}
          <div className="p-4 border-t border-border space-y-2">
            <NavItem icon={Settings} label="Settings" />
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-40 glass border-b border-border">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-secondary"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-display text-xl font-bold text-foreground">
                  Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">
                  Welcome back{user.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ""}!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon-sm">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="hero" className="gap-2" onClick={() => setAddExpenseOpen(true)}>
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Expense</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 space-y-6 overflow-auto">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <Card key={index} className="hover:shadow-medium transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <stat.icon className="w-5 h-5 text-primary" />
                    </div>
                    {stat.change !== "-" && (
                      <span
                        className={`text-xs font-medium ${
                          stat.positive ? "text-success" : "text-destructive"
                        }`}
                      >
                        {stat.change}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold font-display text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Budget Progress */}
          <Card>
            <CardHeader className="flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Monthly Budget</CardTitle>
              <Button variant="ghost" size="icon-sm" onClick={() => setEditBudgetOpen(true)}>
                <Edit2 className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  ${totalSpent.toFixed(2)} of ${monthlyLimit.toFixed(2)} spent
                </span>
                <span className="text-sm font-medium text-foreground">{budgetPercent.toFixed(0)}%</span>
              </div>
              <div className="h-3 rounded-full bg-secondary overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    budgetPercent > 80 ? "bg-destructive" : budgetPercent > 60 ? "bg-warning" : "bg-primary"
                  }`}
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {budgetLeft > 0
                  ? `$${budgetLeft.toFixed(2)} remaining this month.`
                  : "You've exceeded your budget!"}
              </p>
            </CardContent>
          </Card>

          {/* Bank Accounts */}
          <Card>
            <CardHeader className="flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Bank Accounts</CardTitle>
              <Button variant="ghost" size="icon-sm" onClick={() => setManageAccountsOpen(true)}>
                <Building2 className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {bankAccounts.map((acc) => (
                  <div key={acc.id} className="p-3 rounded-xl bg-secondary/50">
                    <p className="text-sm font-medium text-foreground">{acc.name}</p>
                    <p className="text-lg font-bold text-foreground">
                      ${Number(acc.current_balance || 0).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Expense Analytics */}
          <ExpenseAnalytics />

          {/* Recurring Expenses */}
          <RecurringExpensesList onAddNew={() => setAddRecurringOpen(true)} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Transactions */}
            <Card>
              <CardHeader className="flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Recent Transactions</CardTitle>
                <Link to="/transactions">
                  <Button variant="ghost" size="sm">View All</Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {expensesLoading ? (
                  <p className="text-muted-foreground text-sm">Loading...</p>
                ) : recentTransactions.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No transactions yet. Add your first expense!</p>
                ) : (
                  recentTransactions.map((tx, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
                      onClick={() => {
                        const exp = expenses.find((e) => e.id === tx.id);
                        if (exp) {
                          setSelectedExpense(exp);
                          setEditExpenseOpen(true);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center">
                          <tx.icon className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">
                            {tx.description || tx.category}
                          </p>
                          <p className="text-xs text-muted-foreground">{tx.date}</p>
                        </div>
                      </div>
                      <span className="font-semibold text-foreground">
                        ${Math.abs(tx.amount).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Spending by Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {categoryBreakdown.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No category data yet.</p>
                ) : (
                  categoryBreakdown.map((cat, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-foreground">{cat.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {cat.percent}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Voice Quick Add */}
          <Card className="gradient-primary text-primary-foreground">
            <CardContent className="p-6">
              <div className="mb-4">
                <h3 className="font-display text-xl font-bold mb-1">
                  Quick Add Expense
                </h3>
                <p className="text-primary-foreground/80 text-sm">
                  Speak or type naturally: "800 petrol from HDFC yesterday"
                </p>
              </div>
              <VoiceExpenseInput />
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Modals */}
      <AddExpenseModal open={addExpenseOpen} onOpenChange={setAddExpenseOpen} />
      <AddRecurringExpenseModal open={addRecurringOpen} onOpenChange={setAddRecurringOpen} />
      <EditBudgetModal open={editBudgetOpen} onOpenChange={setEditBudgetOpen} />
      <EditExpenseModal
        open={editExpenseOpen}
        onOpenChange={setEditExpenseOpen}
        expense={selectedExpense}
      />
      <ManageAccountsModal open={manageAccountsOpen} onOpenChange={setManageAccountsOpen} />
    </div>
  );
};

const NavItem = ({
  icon: Icon,
  label,
  active = false,
  href,
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  href?: string;
}) => {
  const content = (
    <span
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </span>
  );

  if (href) {
    return <Link to={href}>{content}</Link>;
  }

  return <button className="w-full">{content}</button>;
};

export default Dashboard;
