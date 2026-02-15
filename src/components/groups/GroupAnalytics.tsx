import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAllGroupExpenses, useGroupMembers, useAllGroupSettlements, useGroupExpenseSplitsSummary, getMemberDisplayName } from "@/hooks/useGroups";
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
  const { data: expenses = [] } = useAllGroupExpenses(groupId);
  const { data: members = [] } = useGroupMembers(groupId);
  const { data: settlements = [] } = useAllGroupSettlements(groupId);
  const { data: expenseSplitsSummary = [] } = useGroupExpenseSplitsSummary(groupId);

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

  // Paid vs Owed comparison
  const paidVsOwed = useMemo(() => {
    // Calculate how much each member paid
    const paidMap = new Map<string, number>();
    expenses.forEach((e) => {
      const current = paidMap.get(e.paid_by_member_id) || 0;
      paidMap.set(e.paid_by_member_id, current + Number(e.amount));
    });

    // Get all unique member IDs from both paid and owed
    const allMemberIds = new Set<string>();
    paidMap.forEach((_, memberId) => allMemberIds.add(memberId));
    expenseSplitsSummary.forEach((split) => allMemberIds.add(split.member_id));

    // Create comparison data
    return Array.from(allMemberIds).map((memberId) => {
      const member = members.find((m) => m.id === memberId);
      const split = expenseSplitsSummary.find((s) => s.member_id === memberId);
      return {
        name: member ? getMemberDisplayName(member) : "Unknown",
        paid: paidMap.get(memberId) || 0,
        owed: split ? Number(split.total_owed) : 0,
      };
    }).sort((a, b) => (b.paid + b.owed) - (a.paid + a.owed));
  }, [expenses, expenseSplitsSummary, members]);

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

      {/* Paid vs Owed Comparison */}
      {paidVsOwed.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Paid vs Owed</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Compare what each member paid vs what they owe based on splits
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={paidVsOwed}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  formatter={(value: number) => `₹${value.toFixed(2)}`}
                  contentStyle={{ fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="paid" fill="hsl(var(--primary))" name="Paid" radius={[4, 4, 0, 0]} />
                <Bar dataKey="owed" fill="hsl(var(--chart-3))" name="Owed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
              <p className="font-medium mb-1">💡 Understanding Your Balance:</p>
              <p>• If you <span className="font-medium text-foreground">paid more</span> than you owed → You get money back</p>
              <p>• If you <span className="font-medium text-foreground">paid less</span> than you owed → You owe money</p>
            </div>
          </CardContent>
        </Card>
      )}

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
