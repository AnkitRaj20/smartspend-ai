import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { InstallPrompt } from "@/components/InstallPrompt";
import { UpdateNotification } from "@/components/UpdateNotification";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Recurring from "./pages/Recurring";
import Groups from "./pages/Groups";
import GroupDetail from "./pages/GroupDetail";
import JoinGroupPage from "./pages/JoinGroupPage";
import Pricing from "./pages/Pricing";
import Billing from "./pages/Billing";
import Settings from "./pages/Settings";
import Insights from "./pages/Insights";
import AdminDashboard from "./pages/AdminDashboard";
import AdminDashboardExtended from "./pages/AdminDashboardExtended";
import HaloLanding from "./pages/HaloLanding";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Security from "./pages/Security";
import ProductAIVoice from "./pages/ProductAIVoice";
import ProductBudgets from "./pages/ProductBudgets";
import ProductGroups from "./pages/ProductGroups";
import ProductRecurring from "./pages/ProductRecurring";
import TrustZeroData from "./pages/TrustZeroData";
import TrustClientSide from "./pages/TrustClientSide";
import TrustOffline from "./pages/TrustOffline";
import TrustExport from "./pages/TrustExport";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <InstallPrompt />
        <UpdateNotification />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/recurring" element={<Recurring />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/groups/:groupId" element={<GroupDetail />} />
            <Route path="/groups/join/:inviteCode" element={<JoinGroupPage />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/halo" element={<HaloLanding />} />
            <Route path="/test-landing" element={<HaloLanding />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/security" element={<Security />} />
            <Route path="/product/ai-voice" element={<ProductAIVoice />} />
            <Route path="/product/predictive-budgets" element={<ProductBudgets />} />
            <Route path="/product/group-engine" element={<ProductGroups />} />
            <Route path="/product/recurring" element={<ProductRecurring />} />
            <Route path="/trust/zero-data" element={<TrustZeroData />} />
            <Route path="/trust/client-side" element={<TrustClientSide />} />
            <Route path="/trust/offline" element={<TrustOffline />} />
            <Route path="/trust/export" element={<TrustExport />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
