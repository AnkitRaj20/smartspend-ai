import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Wallet,
  Home,
  CreditCard,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  BarChart3,
  Repeat,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useAdmin";
import { OfflineIndicator } from "@/components/OfflineIndicator";

// const navItems = [
//   { icon: Home, label: "Dashboard", href: "/dashboard" },
//   { icon: CreditCard, label: "Transactions", href: "/transactions" },
//   { icon: Users, label: "Groups", href: "/groups" },
// ];

const navItems = [
  { icon: Home, label: "Dashboard", href: "/dashboard" },
  { icon: CreditCard, label: "Transactions", href: "/transactions" },
  { icon: Users, label: "Groups", href: "/groups" },
  // { icon: BarChart3, label: "Analytics", href: "/dashboard" },
  { icon: Repeat, label: "Recurring", href: "/recurring" },
  // { icon: TrendingUp, label: "Investments", href: "/dashboard" },
  // { icon: Target, label: "Budgets", href: "/dashboard" },
  // { icon: Bell, label: "Alerts", href: "/dashboard" },
];
interface AppSidebarProps {
  children: React.ReactNode;
}

export const AppSidebar = ({ children }: AppSidebarProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useIsAdmin();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const isActive = (href: string) => {
    if (href === "/groups") {
      return location.pathname.startsWith("/groups");
    }
    if (href === "/recurring") {
      return location.pathname === "/recurring";
    }
    return location.pathname === href;
  };

  return (
    <div className="min-h-screen bg-background flex w-full">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 overflow-hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-screen">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl text-foreground">
                Fino<span className="text-gradient">Ryx</span>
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
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Bottom */}
          <div className="p-4 border-t border-border space-y-1">
            {isAdmin && (
              <Link
                to="/admin"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  location.pathname === "/admin"
                    ? "bg-destructive text-destructive-foreground"
                    : "text-destructive hover:bg-destructive/10"
                }`}
              >
                <Shield className="w-5 h-5" />
                Admin
              </Link>
            )}
          {/* <div className="p-4 border-t border-border space-y-1 flex-shrink-0"> */}
            <Link
              to="/settings"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                location.pathname === "/settings"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Settings className="w-5 h-5" />
              Settings
            </Link>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
        {/* </div> */}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Mobile header with menu button */}
        <header className="sticky top-0 z-40 glass border-b border-border lg:hidden">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-secondary"
            >
              <Menu className="w-5 h-5" />
            </button>
            <OfflineIndicator />
          </div>
        </header>

        {/* Desktop offline indicator */}
        {/* <div className="hidden lg:flex justify-end p-2 border-b border-border">
          <OfflineIndicator />
        </div> */}

        {children}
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
