import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useExpenses, useCategories } from "@/hooks/useExpenses";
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
  Legend,
  LineChart,
  Line,
} from "recharts";
import { format, startOfWeek, startOfMonth, subDays, subMonths, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval } from "date-fns";

type TimeRange = "week" | "month" | "year";

export const ExpenseAnalytics = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>("month");
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();

  // Calculate date range
  const now = new Date();
  let startDate: Date;
  let intervals: Date[];

  if (timeRange === "week") {
    startDate = subDays(now, 7);
    intervals = eachDayOfInterval({ start: startDate, end: now });
  } else if (timeRange === "month") {
    startDate = subDays(now, 30);
    intervals = eachWeekOfInterval({ start: startDate, end: now });
  } else {
    startDate = subMonths(now, 12);
    intervals = eachMonthOfInterval({ start: startDate, end: now });
  }

  // Filter expenses by date range
  const filteredExpenses = expenses.filter((exp) => {
    const expDate = new Date(exp.date);
    return expDate >= startDate && expDate <= now;
  });

  // Spending trend data
  const trendData = intervals.map((intervalStart, index) => {
    const intervalEnd = intervals[index + 1] || now;
    const total = filteredExpenses
      .filter((exp) => {
        const expDate = new Date(exp.date);
        return expDate >= intervalStart && expDate < intervalEnd;
      })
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
  });

  // Category breakdown data
  const categoryData = categories
    .map((cat) => {
      const total = filteredExpenses
        .filter((exp) => exp.category_id === cat.id)
        .reduce((sum, exp) => sum + Number(exp.amount), 0);
      return {
        name: cat.name,
        value: total,
        color: cat.color || "#10b981",
      };
    })
    .filter((cat) => cat.value > 0)
    .sort((a, b) => b.value - a.value);

  const totalSpent = filteredExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const avgDaily = totalSpent / (timeRange === "week" ? 7 : timeRange === "month" ? 30 : 365);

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

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4">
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
      </div>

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
                  <YAxis className="text-xs fill-muted-foreground" tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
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

      {/* Category Breakdown */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {categoryData.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No category data for this period.</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pie Chart */}
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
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
                      formatter={(value: number) => [`₹${value.toFixed(2)}`, "Spent"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Category List */}
              <div className="space-y-3">
                {categoryData.map((cat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-sm text-foreground">{cat.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-foreground">
                        ₹{cat.value.toFixed(2)}
                      </span>
                      <span className="text-xs text-muted-foreground ml-2">
                        ({((cat.value / totalSpent) * 100).toFixed(0)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
