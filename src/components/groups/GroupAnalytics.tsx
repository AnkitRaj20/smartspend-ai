import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGroupExpenses, useGroupMembers, useGroupSettlements, getMemberDisplayName } from "@/hooks/useGroups";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { BarChart3, TrendingUp, Users, Calendar } from "lucide-react";

interface GroupAnalyticsProps {
  groupId: string;
}

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "#8884d8",
  "#82ca9d",
  "#ffc658",
];

export function GroupAnalytics({ groupId }: GroupAnalyticsProps) {
  const { data: expensesData } = useGroupExpenses(groupId);
  const { data: members = [] } = useGroupMembers(groupId);
  const { data: settlementsData } = useGroupSettlements(groupId);

  // Extract arrays from the paginated response
  const expenses = expensesData?.data || [];
  const settlements = settlementsData?.data || [];

  const totalExpenses = useMemo(() =>
    expenses.reduce((sum, e) => sum + Number(e.amount), 0),
    [expenses]
  );

  const totalSettlements = useMemo(() =>
    settlements.reduce((sum, s) => sum + Number(s.amount), 0),
    [settlements]
  );

  // Expenses by member (who paid)
  const expensesByMember = useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach((e) => {
      const current = map.get(e.paid_by_member_id) || 0;
      map.set(e.paid_by_member_id, current + Number(e.amount));
    });
    return Array.from(map.entries()).map(([memberId, amount]) => {
      const member = members.find((m) => m.id === memberId);
      return {
        name: member ? getMemberDisplayName(member) : "Unknown",
        value: amount,
      };
    });
  }, [expenses, members]);

  // Monthly expense trend
  const monthlyTrend = useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach((e) => {
      const date = new Date(e.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const current = map.get(key) || 0;
      map.set(key, current + Number(e.amount));
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, amount]) => ({
        month: new Date(month + "-01").toLocaleDateString("default", { month: "short" }),
        amount,
      }));
  }, [expenses]);

  // Top expenses
  const topExpenses = useMemo(() =>
    [...expenses]
      .sort((a, b) => Number(b.amount) - Number(a.amount))
      .slice(0, 5)
      .map((e) => ({
        description: e.description,
        amount: Number(e.amount),
      })),
    [expenses]
  );

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No expenses yet to analyze</p>
          <p className="text-sm text-muted-foreground">Add some expenses to see analytics</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs">Total Spent</span>
            </div>
            <p className="text-xl font-bold">₹{totalExpenses.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-xs">Transactions</span>
            </div>
            <p className="text-xl font-bold">{expenses.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users className="w-4 h-4" />
              <span className="text-xs">Members</span>
            </div>
            <p className="text-xl font-bold">{members.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <BarChart3 className="w-4 h-4" />
              <span className="text-xs">Settled</span>
            </div>
            <p className="text-xl font-bold">₹{totalSettlements.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Expenses by Member Pie Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Expenses by Member</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={expensesByMember}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {expensesByMember.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`₹${value.toFixed(2)}`, "Amount"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trend Bar Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Monthly Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyTrend}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(value: number) => [`₹${value.toFixed(2)}`, "Total"]} />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Expenses */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Top Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {topExpenses.map((expense, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 rounded-lg bg-secondary/50"
              >
                <span className="text-sm truncate flex-1">{expense.description}</span>
                <span className="font-bold ml-2">₹{expense.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
