import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRecurringExpenses } from "@/hooks/useRecurringExpenses";
import { AddRecurringExpenseModal } from "@/components/AddRecurringExpenseModal";
import { RecurringExpensesList } from "@/components/RecurringExpensesList";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";

const Recurring = () => {
  const [addRecurringOpen, setAddRecurringOpen] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const { data: recurringExpenses = [], isLoading } = useRecurringExpenses();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  // Calculate statistics
  const stats = useMemo(() => {
    const activeExpenses = recurringExpenses.filter(
      (e) => e.type === "expense" && e.is_active
    );
    const activeIncome = recurringExpenses.filter(
      (e) => e.type === "income" && e.is_active
    );

    const totalExpenses = activeExpenses.reduce(
      (sum, exp) => sum + Number(exp.amount),
      0
    );
    const totalIncome = activeIncome.reduce(
      (sum, exp) => sum + Number(exp.amount),
      0
    );

    // Calculate monthly totals based on frequency
    const monthlyExpenses = activeExpenses.reduce((sum, exp) => {
      const amount = Number(exp.amount);
      switch (exp.frequency) {
        case "daily":
          return sum + amount * 30;
        case "weekly":
          return sum + amount * 4;
        case "monthly":
          return sum + amount;
        case "weekdays_5":
          return sum + amount * 22; // ~22 weekdays per month
        case "weekdays_6":
          return sum + amount * 26; // ~26 days (Mon-Sat) per month
        default:
          return sum + amount;
      }
    }, 0);

    const monthlyIncome = activeIncome.reduce((sum, exp) => {
      const amount = Number(exp.amount);
      switch (exp.frequency) {
        case "daily":
          return sum + amount * 30;
        case "weekly":
          return sum + amount * 4;
        case "monthly":
          return sum + amount;
        case "weekdays_5":
          return sum + amount * 22;
        case "weekdays_6":
          return sum + amount * 26;
        default:
          return sum + amount;
      }
    }, 0);

    // Get next due date (earliest)
    const activeDates = recurringExpenses
      .filter((e) => e.is_active)
      .map((e) => new Date(e.next_due_date))
      .sort((a, b) => a.getTime() - b.getTime());

    return {
      totalRecurring: recurringExpenses.length,
      activeCount: recurringExpenses.filter((e) => e.is_active).length,
      monthlyExpenses,
      monthlyIncome,
      netMonthly: monthlyIncome - monthlyExpenses,
      nextDue: activeDates[0]
        ? activeDates[0].toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "None",
    };
  }, [recurringExpenses]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  const statCards = [
    {
      label: "Active Recurring",
      value: `${stats.activeCount}/${stats.totalRecurring}`,
      icon: RefreshCw,
      color: "text-primary",
    },
    {
      label: "Monthly Income",
      value: `₹${stats.monthlyIncome.toFixed(2)}`,
      icon: TrendingUp,
      color: "text-success",
    },
    {
      label: "Monthly Expenses",
      value: `₹${stats.monthlyExpenses.toFixed(2)}`,
      icon: TrendingDown,
      color: "text-destructive",
    },
    {
      label: "Next Due Date",
      value: stats.nextDue,
      icon: Calendar,
      color: "text-muted-foreground",
    },
  ];

  return (
    <AppSidebar>
      {/* Header */}
      <header className="glass border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4">
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Recurring Transactions
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your recurring expenses and income
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
            </div>
            <Button
              variant="primary-action"
              className="gap-2 w-full sm:w-auto"
              onClick={() => setAddRecurringOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Add Recurring</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6 space-y-6 overflow-auto">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/5 rounded-[24px] hover:shadow-md transition-shadow">
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
                <p className="text-2xl font-bold font-display text-foreground">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Net Monthly Impact */}
        <div className={`bg-white dark:bg-[#111111] rounded-[24px] border ${stats.netMonthly >= 0 ? "border-success/50" : "border-destructive/50"}`}>
          <div className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Estimated Monthly Net Impact
                </p>
                <p
                  className={`text-2xl sm:text-3xl font-bold font-display ${
                    stats.netMonthly >= 0 ? "text-success" : "text-destructive"
                  }`}
                >
                  {stats.netMonthly >= 0 ? "+" : "-"}₹
                  {Math.abs(stats.netMonthly).toFixed(2)}
                </p>
              </div>
              <div className="text-muted-foreground text-sm flex gap-4 sm:flex-col sm:gap-0 sm:text-right">
                <p>Income: ₹{stats.monthlyIncome.toFixed(2)}</p>
                <p>Expenses: ₹{stats.monthlyExpenses.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recurring Expenses List */}
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            Loading...
          </div>
        ) : (
          <RecurringExpensesList onAddNew={() => setAddRecurringOpen(true)} />
        )}
      </main>

      {/* Modals */}
      <AddRecurringExpenseModal
        open={addRecurringOpen}
        onOpenChange={setAddRecurringOpen}
      />
    </AppSidebar>
  );
};

export default Recurring;
