import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useExpenses, useCategories, useBankAccounts, useBudgetLimits, useCurrentMonthExpenses } from "@/hooks/useExpenses";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  format,
  startOfWeek,
  startOfMonth,
  subDays,
  subMonths,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  startOfYear,
  subYears,
  getDay,
} from "date-fns";
import { TrendingUp, TrendingDown, Calendar, Target, CreditCard, Star } from "lucide-react";

type TimeRange = "week" | "month" | "year";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const ExpenseAnalytics = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>("month");
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  const { data: bankAccounts = [] } = useBankAccounts();
  const { data: budgetLimits } = useBudgetLimits();
  const { data: currentMonthExpenses = [] } = useCurrentMonthExpenses();

  // Calculate date ranges
  const now = new Date();
  const { startDate, intervals, prevStartDate, prevEndDate } = useMemo(() => {
    let start: Date;
    let intervals: Date[];
    let prevStart: Date;
    let prevEnd: Date;

    if (timeRange === "week") {
      start = subDays(now, 7);
      intervals = eachDayOfInterval({ start, end: now });
      prevStart = subDays(start, 7);
      prevEnd = start;
    } else if (timeRange === "month") {
      start = subDays(now, 30);
      intervals = eachWeekOfInterval({ start, end: now });
      prevStart = subDays(start, 30);
      prevEnd = start;
    } else {
      start = subMonths(now, 12);
      intervals = eachMonthOfInterval({ start, end: now });
      prevStart = subMonths(start, 12);
      prevEnd = start;
    }

    return { startDate: start, intervals, prevStartDate: prevStart, prevEndDate: prevEnd };
  }, [timeRange, now]);

  // Filter expenses by current and previous periods
  const filteredExpenses = useMemo(() =>
    expenses.filter((exp) => {
      const expDate = new Date(exp.date);
      return expDate >= startDate && expDate <= now;
    }), [expenses, startDate, now]
  );

  const prevPeriodExpenses = useMemo(() =>
    expenses.filter((exp) => {
      const expDate = new Date(exp.date);
      return expDate >= prevStartDate && expDate < prevEndDate;
    }), [expenses, prevStartDate, prevEndDate]
  );

  // Calculate totals (filter out income - only count expenses)
  const totalSpent = filteredExpenses
    .filter(exp => exp.type !== 'income')
    .reduce((sum, exp) => sum + Number(exp.amount), 0);
  const prevPeriodTotal = prevPeriodExpenses
    .filter(exp => exp.type !== 'income')
    .reduce((sum, exp) => sum + Number(exp.amount), 0);
  const periodChange = prevPeriodTotal > 0 ? ((totalSpent - prevPeriodTotal) / prevPeriodTotal) * 100 : 0;
  const avgDaily = totalSpent / (timeRange === "week" ? 7 : timeRange === "month" ? 30 : 365);

  // Budget progress (only for current month)
  const monthlyLimit = budgetLimits?.monthly_limit || 0;
  const monthlySpent = currentMonthExpenses
    .filter(exp => exp.type !== 'income')
    .reduce((sum, exp) => sum + Number(exp.amount), 0);
  const budgetPercent = monthlyLimit > 0 ? Math.min((monthlySpent / monthlyLimit) * 100, 100) : 0;

  // Spending trend data
  const trendData = useMemo(() =>
    intervals.map((intervalStart, index) => {
      const intervalEnd = intervals[index + 1] || now;
      const total = filteredExpenses
        .filter((exp) => {
          const expDate = new Date(exp.date);
          return expDate >= intervalStart && expDate < intervalEnd;
        })
        .filter(exp => exp.type !== 'income') // Only count expenses
        .reduce((sum, exp) => sum + Number(exp.amount), 0);

      let label: string;
      if (timeRange === "week") {
        label = format(intervalStart, "EEE");
      } else if (timeRange === "month") {
        label = format(intervalStart, "MMM d");
      } else {
        label = format(intervalStart, "MMM");
      }

      return { name: label, amount: total };
    }), [intervals, filteredExpenses, timeRange, now]
  );

  // Category breakdown data
  const categoryData = useMemo(() =>
    categories
      .map((cat) => {
        const total = filteredExpenses
          .filter((exp) => exp.category_id === cat.id)
          .filter(exp => exp.type !== 'income') // Only count expenses
          .reduce((sum, exp) => sum + Number(exp.amount), 0);
        return {
          name: cat.name,
          value: total,
          color: cat.color || "#10b981",
        };
      })
      .filter((cat) => cat.value > 0)
      .sort((a, b) => b.value - a.value),
    [categories, filteredExpenses]
  );

  // Top 5 expenses
  const topExpenses = useMemo(() =>
    [...filteredExpenses]
      .filter(exp => exp.type !== 'income') // Exclude income from top expenses
      .sort((a, b) => Number(b.amount) - Number(a.amount))
      .slice(0, 5)
      .map((exp) => ({
        description: exp.description || "No description",
        amount: Number(exp.amount),
        date: exp.date ? format(new Date(exp.date), "MMM d") : "N/A",
        category: categories.find(c => c.id === exp.category_id)?.name || "Uncategorized",
      })),
    [filteredExpenses, categories]
  );

  // Day of week analysis
  const dayOfWeekData = useMemo(() => {
    const dayTotals = Array(7).fill(0);
    filteredExpenses.filter(exp => exp.type !== 'income').forEach((exp) => {
      const day = getDay(new Date(exp.date));
      dayTotals[day] += Number(exp.amount);
    });
    return DAY_NAMES.map((name, index) => ({
      name,
      amount: dayTotals[index],
    }));
  }, [filteredExpenses]);

  // Payment method breakdown
  const paymentMethodData = useMemo(() =>
    bankAccounts
      .map((acc) => {
        const total = filteredExpenses
          .filter((exp) => exp.bank_account_id === acc.id)
          .filter(exp => exp.type !== 'income') // Only count expenses
          .reduce((sum, exp) => sum + Number(exp.amount), 0);
        return {
          name: acc.name,
          value: total,
        };
      })
      .filter((acc) => acc.value > 0)
      .sort((a, b) => b.value - a.value),
    [bankAccounts, filteredExpenses]
  );

  // Spending insights
  const insights = useMemo(() => {
    const mostFrequentCategory = categoryData.length > 0 ? categoryData[0].name : "N/A";

    const dayTotals = Array(7).fill(0);
    filteredExpenses.filter(exp => exp.type !== 'income').forEach((exp) => {
      const day = getDay(new Date(exp.date));
      dayTotals[day] += Number(exp.amount);
    });
    const highestDayIndex = dayTotals.indexOf(Math.max(...dayTotals));
    const highestSpendingDay = DAY_NAMES[highestDayIndex];

    const expenseCount = filteredExpenses.filter(exp => exp.type !== 'income').length;
    const avgTransaction = expenseCount > 0
      ? totalSpent / expenseCount
      : 0;

    return {
      mostFrequentCategory,
      highestSpendingDay,
      avgTransaction,
      transactionCount: expenseCount,
    };
  }, [categoryData, filteredExpenses, totalSpent]);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];

  return (
    <div className="space-y-6">
      {/* Header with time range selector */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-foreground">Expense Analytics</h2>
        <div className="flex gap-2">
          {(["week", "month", "year"] as TimeRange[]).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange(range)}
              className="capitalize"
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary cards - 2x2 grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Spent</p>
            <p className="text-2xl font-bold text-foreground">₹{totalSpent.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">
              Last {timeRange === "week" ? "7 days" : timeRange === "month" ? "30 days" : "12 months"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Daily Average</p>
            <p className="text-2xl font-bold text-foreground">₹{avgDaily.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Per day</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              {periodChange >= 0 ? (
                <TrendingUp className="w-4 h-4 text-destructive" />
              ) : (
                <TrendingDown className="w-4 h-4 text-success" />
              )}
              <p className="text-sm text-muted-foreground">vs Previous Period</p>
            </div>
            <p className={`text-2xl font-bold ${periodChange >= 0 ? "text-destructive" : "text-success"}`}>
              {periodChange >= 0 ? "+" : ""}{periodChange.toFixed(1)}%
            </p>
            <p className="text-xs text-muted-foreground">
              {prevPeriodTotal > 0 ? `₹${prevPeriodTotal.toFixed(2)}` : "No previous data"}
            </p>
          </CardContent>
        </Card>

        {timeRange === "month" && monthlyLimit > 0 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-4 h-4 text-primary" />
                <p className="text-sm text-muted-foreground">Budget Status</p>
              </div>
              <p className="text-2xl font-bold text-foreground">{budgetPercent.toFixed(0)}%</p>
              <div className="mt-2 h-2 rounded-full bg-secondary overflow-hidden">
                <div
                  className={`h-full transition-all ${budgetPercent > 100 ? "bg-destructive" : budgetPercent > 80 ? "bg-warning" : "bg-success"
                    }`}
                  style={{ width: `${Math.min(budgetPercent, 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {timeRange !== "month" && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-4 h-4 text-primary" />
                <p className="text-sm text-muted-foreground">Transactions</p>
              </div>
              <p className="text-2xl font-bold text-foreground">{filteredExpenses.length}</p>
              <p className="text-xs text-muted-foreground">
                Avg: ₹{insights.avgTransaction.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Trend Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Spending Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.length === 0 || totalSpent === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No expense data for this period.</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="name" className="text-xs fill-muted-foreground" />
                    <YAxis className="text-xs fill-muted-foreground" tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      itemStyle={{
                        color: "hsl(var(--foreground))",
                      }}
                      labelStyle={{
                        color: "hsl(var(--foreground))",
                      }}
                      formatter={(value: number) => [`₹${value.toFixed(2)}`, "Spent"]}
                    />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Breakdown Pie Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No category data for this period.</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      itemStyle={{
                        color: "hsl(var(--foreground))",
                      }}
                      labelStyle={{
                        color: "hsl(var(--foreground))",
                      }}
                      formatter={(value: number) => [`₹${value.toFixed(2)}`, "Spent"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Insights Grid - 3 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Top Expenses */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Star className="w-4 h-4" />
              Top 5 Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topExpenses.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No expenses yet.</p>
            ) : (
              <div className="space-y-2">
                {topExpenses.map((exp, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{exp.description}</p>
                      <p className="text-xs text-muted-foreground">{exp.date} • {exp.category}</p>
                    </div>
                    <span className="text-sm font-bold text-foreground ml-2">₹{exp.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Day of Week Analysis */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Spending by Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredExpenses.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No data available.</p>
            ) : (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dayOfWeekData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      itemStyle={{
                        color: "hsl(var(--foreground))",
                      }}
                      labelStyle={{
                        color: "hsl(var(--foreground))",
                      }}
                      formatter={(value: number) => [`₹${value.toFixed(2)}`, "Spent"]}
                    />
                    <Bar dataKey="amount" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Method Breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Payment Methods
            </CardTitle>
          </CardHeader>
          <CardContent>
            {paymentMethodData.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No payment data.</p>
            ) : (
              <div className="space-y-3">
                {paymentMethodData.map((method, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-sm text-foreground">{method.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-foreground">
                        ₹{method.value.toFixed(2)}
                      </span>
                      <span className="text-xs text-muted-foreground ml-2">
                        ({((method.value / totalSpent) * 100).toFixed(0)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Spending Insights Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Spending Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Most Used Category</p>
              <p className="text-sm font-medium text-foreground mt-1">{insights.mostFrequentCategory}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Highest Spending Day</p>
              <p className="text-sm font-medium text-foreground mt-1">{insights.highestSpendingDay}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg Transaction</p>
              <p className="text-sm font-medium text-foreground mt-1">₹{insights.avgTransaction.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Transactions</p>
              <p className="text-sm font-medium text-foreground mt-1">{insights.transactionCount}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
