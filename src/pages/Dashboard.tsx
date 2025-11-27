import { useState } from "react";
import { Link } from "react-router-dom";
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
  Mic,
} from "lucide-react";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const stats = [
    {
      label: "Total Spent",
      value: "$2,450",
      change: "-12%",
      positive: true,
      icon: TrendingDown,
    },
    {
      label: "Budget Left",
      value: "$1,550",
      change: "38%",
      positive: true,
      icon: Target,
    },
    {
      label: "Investments",
      value: "$8,240",
      change: "+5.2%",
      positive: true,
      icon: TrendingUp,
    },
    {
      label: "Savings",
      value: "$3,120",
      change: "+8%",
      positive: true,
      icon: PiggyBank,
    },
  ];

  const recentTransactions = [
    { category: "Shopping", icon: ShoppingCart, amount: -85.5, date: "Today" },
    { category: "Rent", icon: Home, amount: -1200, date: "Nov 25" },
    { category: "Transport", icon: Car, amount: -45.0, date: "Nov 24" },
    { category: "Food", icon: Utensils, amount: -32.5, date: "Nov 24" },
    { category: "Salary", icon: CreditCard, amount: 5000, date: "Nov 23" },
  ];

  const categories = [
    { name: "Food & Dining", percent: 35, color: "bg-primary" },
    { name: "Transport", percent: 25, color: "bg-accent" },
    { name: "Shopping", percent: 20, color: "bg-warning" },
    { name: "Bills", percent: 15, color: "bg-info" },
    { name: "Other", percent: 5, color: "bg-muted-foreground" },
  ];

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
            <NavItem icon={Home} label="Dashboard" active />
            <NavItem icon={CreditCard} label="Expenses" />
            <NavItem icon={TrendingUp} label="Investments" />
            <NavItem icon={Target} label="Budgets" />
            <NavItem icon={Bell} label="Alerts" />
          </nav>

          {/* Bottom */}
          <div className="p-4 border-t border-border space-y-2">
            <NavItem icon={Settings} label="Settings" />
            <NavItem icon={LogOut} label="Logout" />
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
                  Welcome back, John!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon-sm">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="hero" className="gap-2">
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
                    <span
                      className={`text-xs font-medium ${
                        stat.positive ? "text-success" : "text-destructive"
                      }`}
                    >
                      {stat.change}
                    </span>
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
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Monthly Budget</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  $2,450 of $4,000 spent
                </span>
                <span className="text-sm font-medium text-foreground">61%</span>
              </div>
              <div className="h-3 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-budget-caution transition-all duration-500"
                  style={{ width: "61%" }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                You're on track! $1,550 remaining for 5 more days.
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Transactions */}
            <Card>
              <CardHeader className="flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Recent Transactions</CardTitle>
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentTransactions.map((tx, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center">
                        <tx.icon className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          {tx.category}
                        </p>
                        <p className="text-xs text-muted-foreground">{tx.date}</p>
                      </div>
                    </div>
                    <span
                      className={`font-semibold ${
                        tx.amount > 0 ? "text-success" : "text-foreground"
                      }`}
                    >
                      {tx.amount > 0 ? "+" : ""}${Math.abs(tx.amount).toFixed(2)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Spending by Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {categories.map((cat, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-foreground">{cat.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {cat.percent}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full ${cat.color} transition-all duration-500`}
                        style={{ width: `${cat.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Quick Add */}
          <Card className="gradient-primary text-primary-foreground">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold mb-1">
                    Quick Add Expense
                  </h3>
                  <p className="text-primary-foreground/80 text-sm">
                    Use voice or tap to add expenses in seconds
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="glass"
                    className="bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground border-primary-foreground/20"
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Voice Input
                  </Button>
                  <Button
                    variant="glass"
                    className="bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground border-primary-foreground/20"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Manual
                  </Button>
                </div>
              </div>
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
    </div>
  );
};

const NavItem = ({
  icon: Icon,
  label,
  active = false,
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
}) => (
  <button
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      active
        ? "bg-primary/10 text-primary"
        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
    }`}
  >
    <Icon className="w-5 h-5" />
    {label}
  </button>
);

export default Dashboard;
