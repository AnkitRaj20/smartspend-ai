import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  CreditCard,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Repeat,
  DollarSign,
  Receipt,
  Sparkles,
  Shield,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import FinoryxLogo from "@/components/landing/FinoryxLogo";

const navItems = [
  { icon: Home, label: "Dashboard", href: "/dashboard" },
  { icon: CreditCard, label: "Transactions", href: "/transactions" },
  { icon: Repeat, label: "Recurring", href: "/recurring" },
  { icon: Users, label: "Groups", href: "/groups" },
  { icon: Sparkles, label: "AI Insights", href: "/insights" },
  { icon: DollarSign, label: "Pricing", href: "/pricing" },
  { icon: Receipt, label: "Billing", href: "/billing" },
];

interface AppSidebarProps {
  children: React.ReactNode;
}

export const AppSidebar = ({ children }: AppSidebarProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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
    <div className="min-h-screen bg-[#F5F5F5] dark:bg-[#0A0A0A] flex w-full">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#111111] border-r border-black/5 dark:border-white/5 shadow-2xl lg:shadow-none transform transition-transform duration-200 overflow-hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-screen">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group transition-opacity hover:opacity-80">
              <FinoryxLogo className="w-7 h-7 text-black dark:text-white transition-transform duration-300 group-hover:scale-105" />
              <span className="text-xl font-medium tracking-tight text-black dark:text-white">
                Finoryx
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg text-black/60 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
            <p className="px-3 text-xs font-semibold text-black/40 dark:text-white/30 uppercase tracking-wider mb-3">Main Menu</p>
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-black/5 text-black dark:bg-white/10 dark:text-white shadow-sm"
                      : "text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${active ? "text-emerald-600 dark:text-emerald-400" : ""}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Bottom */}
          <div className="p-4 border-t border-black/5 dark:border-white/5 space-y-1 flex-shrink-0">
            {user?.isAdmin && (
              <Link
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive("/admin")
                    ? "bg-black/5 text-black dark:bg-white/10 dark:text-white shadow-sm"
                    : "text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                <Shield className={`w-4 h-4 ${isActive("/admin") ? "text-emerald-600 dark:text-emerald-400" : ""}`} />
                Admin
              </Link>
            )}
            <Link
              to="/settings"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive("/settings")
                  ? "bg-black/5 text-black dark:bg-white/10 dark:text-white shadow-sm"
                  : "text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Settings className={`w-4 h-4 ${isActive("/settings") ? "text-emerald-600 dark:text-emerald-400" : ""}`} />
              Settings
            </Link>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Mobile header with menu button */}
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#111111]/80 backdrop-blur-md border-b border-black/5 dark:border-white/5 lg:hidden">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-black/60 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
            </div>
          </div>
        </header>

        {/* The children content */}
        <div className="flex-1 bg-[#F5F5F5] dark:bg-[#111111]">
          {children}
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
