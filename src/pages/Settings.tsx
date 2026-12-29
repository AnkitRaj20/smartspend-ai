import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Mail,
  CreditCard,
  Users,
  TrendingUp,
  User,
  Shield,
  Moon,
  Sun,
  Monitor,
  Globe,
  Download,
  Trash2,
  Key,
  Smartphone,
  Eye,
  EyeOff,
  AlertTriangle,
  Save,
  Settings as SettingsIcon,
  Palette,
  Languages,
  FolderOpen,
  Edit,
  Trash,
  RefreshCw,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import { EmailImportSettings } from "@/components/EmailImportSettings";
import { categoriesService } from "@/services/dataService";
import { AppSidebar } from "@/components/layout/AppSidebar";
import axios from "axios";
import { ThemeMode, applyTheme } from "@/lib/theme";
import { useAuth } from "@/contexts/AuthContext";
import { OneSignalNotificationSettings } from "@/components/OneSignalNotificationSettings";
import { OneSignalDebug } from "@/components/OneSignalDebug";
import { OneSignalProductionDebug } from "@/components/OneSignalProductionDebug";
import { CheckForUpdatesButton } from "@/components/CheckForUpdatesButton";
import { clearPWAData } from "@/lib/pwa-utils";


const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

interface NotificationPreferences {
  email_verified: boolean;
  budget_alerts: boolean;
  weekly_summary: boolean;
  monthly_recap: boolean;
  group_updates: boolean;
  marketing_emails: boolean;
  payment_receipts: boolean;
}

interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  plan: string;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  // icon: string;
  color: string;
  is_default: boolean;
}

export default function Settings() {
  const { user } = useAuth();
  const [preferences, setPreferences] =
    useState<NotificationPreferences | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [showPassword, setShowPassword] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
    loadThemePreference();

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstallable(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const loadThemePreference = () => {
    const savedTheme = (localStorage.getItem("theme") as ThemeMode) || "system";
    setTheme(savedTheme);
  };

  const handleThemeChange = (newTheme: ThemeMode) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
    toast.success("Theme updated successfully");
  };

  const handleInstallApp = async () => {
    if (!deferredPrompt) {
      toast.error("App installation is not available");
      return;
    }

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      toast.success("App installed successfully!");
      setIsInstallable(false);
    } else {
      toast.info("App installation cancelled");
    }

    // Clear the deferredPrompt
    setDeferredPrompt(null);
  };

  const handlePWAReset = () => {
    try {
      clearPWAData();
      toast.success("PWA cache cleared! Refresh to apply.", {
        description: "Update notifications have been reset.",
        duration: 3000,
      });
    } catch (error) {
      toast.error("Failed to clear PWA cache");
    }
  };

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const [preferencesRes, profileRes, categoriesData] = await Promise.all([
        axios.get(`${API_URL}/notifications/preferences`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        categoriesService.getCategories(),
      ]);

      setPreferences(preferencesRes.data.preferences);
      setProfile(profileRes.data.data);
      setCategories(categoriesData);
      setFormData((prev) => ({
        ...prev,
        fullName: profileRes.data.data.fullName,
      }));
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const updatePreference = async (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => {
    if (!preferences) return;

    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);

    setSaving(true);
    try {
      const token = localStorage.getItem("accessToken");
      await axios.put(
        `${API_URL}/notifications/preferences`,
        { [key]: value },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      toast.success("Notification preferences updated");
    } catch (error) {
      console.error("Error updating preferences:", error);
      toast.error("Failed to update preferences");
      setPreferences(preferences);
    } finally {
      setSaving(false);
    }
  };

  const updateProfile = async () => {
    if (!formData.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("accessToken");
      await axios.put(
        `${API_URL}/auth/me`,
        { fullName: formData.fullName },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setProfile((prev) =>
        prev ? { ...prev, fullName: formData.fullName } : null,
      );
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!formData.currentPassword || !formData.newPassword) {
      toast.error("Please fill in all password fields");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (formData.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("accessToken");
      await axios.put(
        `${API_URL}/auth/change-password`,
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setFormData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      toast.success("Password changed successfully");
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  const exportData = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.get(`${API_URL}/export/all`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `smartspend-data-${new Date().toISOString().split("T")[0]}.json`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Data exported successfully");
    } catch (error) {
      console.error("Error exporting data:", error);
      toast.error("Failed to export data");
    }
  };

  const deleteAccount = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      await axios.delete(`${API_URL}/auth/account`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      localStorage.clear();
      toast.success("Account deleted successfully");
      navigate("/login");
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Failed to delete account");
    }
  };

  const updateCategory = async (category: Category) => {
    if (!editingCategory) return;

    setSaving(true);
    try {
      await categoriesService.updateCategory(editingCategory.id, {
        name: editingCategory.name,
        // icon: editingCategory.icon,
        color: editingCategory.color,
      });

      setCategories((prev) =>
        prev.map((c) => (c.id === editingCategory.id ? editingCategory : c)),
      );
      setEditingCategory(null);
      toast.success("Category updated successfully");
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error("Failed to update category");
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (id: string) => {
    setSaving(true);
    try {
      await categoriesService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Category deleted successfully");
    } catch (error: any) {
      console.error("Error deleting category:", error);
      toast.error(error.response?.data?.message || "Failed to delete category");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppSidebar>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">Loading settings...</p>
          </div>
        </div>
      </AppSidebar>
    );
  }

  return (
    <AppSidebar>
      {/* Debug Panel - Shows in dev, or in prod with ?debug=true */}
      {import.meta.env.DEV && <OneSignalDebug />}
      {new URLSearchParams(window.location.search).get('debug') === 'true' && <OneSignalProductionDebug />}

      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 lg:py-8 max-w-6xl">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
            <SettingsIcon className="h-6 w-6 sm:h-8 sm:w-8" />
            Settings
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2">
            Manage your account, preferences, and application settings
          </p>
        </div>

        <Tabs defaultValue={new URLSearchParams(window.location.search).get("tab") || "profile"} className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 h-auto">
            <TabsTrigger
              value="profile"
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2"
            >
              <User className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2"
            >
              <FolderOpen className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Categories</span>
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2"
            >
              <Bell className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            <TabsTrigger
              value="appearance"
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2"
            >
              <Palette className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Appearance</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2"
            >
              <Shield className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Security</span>
            </TabsTrigger>
            <TabsTrigger
              value="email-sync"
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2"
            >
              <Mail className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Email Sync</span>
            </TabsTrigger>
            {/* <TabsTrigger value="data" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm py-2">
                            <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">Data</span>
                        </TabsTrigger> */}
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <User className="h-4 w-4 sm:h-5 sm:w-5" />
                  Profile Information
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Update your personal information and account details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                  <Avatar className="h-16 w-16 sm:h-20 sm:w-20">
                    <AvatarImage src="" alt={profile?.fullName} />
                    <AvatarFallback className="text-base sm:text-lg">
                      {profile?.fullName
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-2 flex-1">
                    <h3 className="text-base sm:text-lg font-semibold">
                      {profile?.fullName}
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground break-all">
                      {profile?.email}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          profile?.emailVerified ? "default" : "secondary"
                        }
                      >
                        {profile?.emailVerified ? "Verified" : "Unverified"}
                      </Badge>
                      <Badge variant="outline">
                        {profile?.plan?.toUpperCase() || "FREE"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          fullName: e.target.value,
                        }))
                      }
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      value={profile?.email || ""}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Email cannot be changed. Contact support if needed.
                    </p>
                  </div>

                  <Button
                    onClick={updateProfile}
                    disabled={saving}
                    className="w-full sm:w-fit"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <FolderOpen className="h-4 w-4 sm:h-5 sm:w-5" />
                  Manage Categories
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Edit or delete your custom categories (default categories
                  cannot be modified)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categories.filter((c) => !c.is_default).length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No custom categories yet. Create one from the expense
                      form.
                    </p>
                  ) : (
                    categories
                      .filter((c) => !c.is_default)
                      .map((category) => (
                        <div
                          key={category.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            {/* <div 
                                                        className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
                                                        style={{ backgroundColor: category.color + '20' }}
                                                    >
                                                        {category.icon}
                                                    </div> */}
                            <span className="font-medium">{category.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingCategory(category)}
                              disabled={saving}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={saving}
                                >
                                  <Trash className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete Category?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will remove the category. Existing
                                    expenses will keep their category reference.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteCategory(category.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Edit Category Dialog */}
            {editingCategory && (
              <AlertDialog
                open={!!editingCategory}
                onOpenChange={() => setEditingCategory(null)}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Edit Category</AlertDialogTitle>
                    <AlertDialogDescription>
                      Update the category name, and color
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Category Name</Label>
                      <Input
                        value={editingCategory.name}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            name: e.target.value,
                          })
                        }
                        placeholder="Category name"
                      />
                    </div>
                    {/* <div className="space-y-2">
                                            <Label>Icon (emoji)</Label>
                                            <Input
                                                value={editingCategory.icon}
                                                onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                                                placeholder="📁"
                                                maxLength={2}
                                            />
                                        </div> */}
                    <div className="space-y-2">
                      <Label>Color</Label>
                      <Input
                        type="color"
                        value={editingCategory.color}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            color: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => updateCategory(editingCategory)}
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4 sm:space-y-6">
            {/* OneSignal Push Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Smartphone className="h-4 w-4 sm:h-5 sm:w-5" />
                  Push Notifications
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Receive instant alerts on all your devices
                </CardDescription>
              </CardHeader>
              <CardContent>
                <OneSignalNotificationSettings />
              </CardContent>
            </Card>

            {/* Email Verification Status */}
            {preferences && !preferences.email_verified && (
              <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950 dark:border-yellow-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-yellow-900 dark:text-yellow-100">
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
                    Email Not Verified
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm text-yellow-800 dark:text-yellow-200">
                    Please check your inbox and verify your email address to
                    enable all notifications
                  </CardDescription>
                </CardHeader>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
                  Email Notifications
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Choose which emails you want to receive from us
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="flex items-start sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label
                      htmlFor="budget-alerts"
                      className="text-base font-medium"
                    >
                      Budget Alerts
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified when you reach 80% and 100% of your budget
                      limits
                    </p>
                  </div>
                  <Switch
                    id="budget-alerts"
                    checked={preferences?.budget_alerts || false}
                    onCheckedChange={(checked) =>
                      updatePreference("budget_alerts", checked)
                    }
                    disabled={saving || !preferences?.email_verified}
                  />
                </div>

                <Separator />

                <div className="flex items-start sm:items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1">
                    <Label
                      htmlFor="weekly-summary"
                      className="text-sm sm:text-base font-medium flex items-center gap-2"
                    >
                      <TrendingUp className="h-4 w-4" />
                      Weekly Summary
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Receive a weekly report of your spending and financial
                      insights
                    </p>
                  </div>
                  <Switch
                    id="weekly-summary"
                    checked={preferences?.weekly_summary || false}
                    onCheckedChange={(checked) =>
                      updatePreference("weekly_summary", checked)
                    }
                    disabled={saving || !preferences?.email_verified}
                  />
                </div>

                <Separator />

                <div className="flex items-start sm:items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1">
                    <Label
                      htmlFor="monthly-recap"
                      className="text-sm sm:text-base font-medium"
                    >
                      Monthly Recap
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Get a comprehensive monthly financial report
                    </p>
                  </div>
                  <Switch
                    id="monthly-recap"
                    checked={preferences?.monthly_recap || false}
                    onCheckedChange={(checked) =>
                      updatePreference("monthly_recap", checked)
                    }
                    disabled={saving || !preferences?.email_verified}
                  />
                </div>

                <Separator />

                <div className="flex items-start sm:items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1">
                    <Label
                      htmlFor="group-updates"
                      className="text-sm sm:text-base font-medium flex items-center gap-2"
                    >
                      <Users className="h-4 w-4" />
                      Group Updates
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Notifications about group expenses and settlements
                    </p>
                  </div>
                  <Switch
                    id="group-updates"
                    checked={preferences?.group_updates || false}
                    onCheckedChange={(checked) =>
                      updatePreference("group_updates", checked)
                    }
                    disabled={saving || !preferences?.email_verified}
                  />
                </div>

                <Separator />

                <div className="flex items-start sm:items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1">
                    <Label
                      htmlFor="payment-receipts"
                      className="text-sm sm:text-base font-medium flex items-center gap-2"
                    >
                      <CreditCard className="h-4 w-4" />
                      Payment Receipts
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Receive receipts for subscription payments
                    </p>
                  </div>
                  <Switch
                    id="payment-receipts"
                    checked={preferences?.payment_receipts || false}
                    onCheckedChange={(checked) =>
                      updatePreference("payment_receipts", checked)
                    }
                    disabled={saving || !preferences?.email_verified}
                  />
                </div>

                <Separator />

                <div className="flex items-start sm:items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1">
                    <Label
                      htmlFor="marketing-emails"
                      className="text-sm sm:text-base font-medium"
                    >
                      Marketing & Updates
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Product updates, tips, and promotional offers
                    </p>
                  </div>
                  <Switch
                    id="marketing-emails"
                    checked={preferences?.marketing_emails || false}
                    onCheckedChange={(checked) =>
                      updatePreference("marketing_emails", checked)
                    }
                    disabled={saving}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Sync Tab */}
          <TabsContent value="email-sync" className="space-y-4 sm:space-y-6">
            <EmailImportSettings />
          </TabsContent>
          <TabsContent value="appearance" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Palette className="h-4 w-4 sm:h-5 sm:w-5" />
                  Theme Preferences
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Customize the appearance of your application
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="space-y-4">
                  <Label className="text-sm sm:text-base font-medium">
                    Color Theme
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    <div
                      className={`p-3 sm:p-4 rounded-lg border-2 cursor-pointer transition-colors ${theme === "light"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                        }`}
                      onClick={() => handleThemeChange("light")}
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Sun className="h-4 w-4 sm:h-5 sm:w-5" />
                        <div>
                          <p className="text-sm sm:text-base font-medium">
                            Light
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Bright and clean
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`p-3 sm:p-4 rounded-lg border-2 cursor-pointer transition-colors ${theme === "dark"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                        }`}
                      onClick={() => handleThemeChange("dark")}
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Moon className="h-4 w-4 sm:h-5 sm:w-5" />
                        <div>
                          <p className="text-sm sm:text-base font-medium">
                            Dark
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Easy on the eyes
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`p-3 sm:p-4 rounded-lg border-2 cursor-pointer transition-colors ${theme === "system"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                        }`}
                      onClick={() => handleThemeChange("system")}
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Monitor className="h-4 w-4 sm:h-5 sm:w-5" />
                        <div>
                          <p className="text-sm sm:text-base font-medium">
                            System
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Follows device
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Install App Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Download className="h-4 w-4 sm:h-5 sm:w-5" />
                  Install App
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Install Finoryx as a standalone app on your device for a better experience
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {window.matchMedia('(display-mode: standalone)').matches ? (
                  <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <svg className="h-5 w-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-900 dark:text-green-100">
                          App Already Installed
                        </p>
                        <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                          You're currently using Finoryx as an installed app.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : isInstallable ? (
                  <div className="space-y-3">
                    <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-900 dark:text-blue-100">
                        Install Finoryx to get:
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-blue-800 dark:text-blue-200">
                        <li className="flex items-center gap-2">
                          <span className="text-blue-500">•</span>
                          Faster loading times
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-blue-500">•</span>
                          Offline access
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-blue-500">•</span>
                          App icon on your home screen
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-blue-500">•</span>
                          Better mobile experience
                        </li>
                      </ul>
                    </div>
                    <Button
                      onClick={handleInstallApp}
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Install Finoryx
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">
                      App installation is not currently available. This could be because:
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <span>•</span>
                        The app is already installed
                      </li>
                      <li className="flex items-center gap-2">
                        <span>•</span>
                        Your browser doesn't support PWA installation
                      </li>
                      <li className="flex items-center gap-2">
                        <span>•</span>
                        You've previously dismissed the install prompt
                      </li>
                    </ul>
                    <p className="text-xs text-muted-foreground mt-3">
                      Try using Chrome, Edge, or Safari for the best experience.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Check for Updates Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5" />
                  App Updates
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Keep your app up to date with the latest features and bug fixes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground mb-2">
                    When you install Finoryx as an app, we'll automatically check for updates every hour.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    You can also manually check for updates using the button below.
                  </p>
                </div>
                <CheckForUpdatesButton />
                
                {/* PWA Reset Option */}
                {window.matchMedia('(display-mode: standalone)').matches && (
                  <div className="pt-4 border-t">
                    <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 mb-3">
                      <p className="text-sm font-medium text-orange-900 dark:text-orange-100 mb-1">
                        Seeing repeated update notifications?
                      </p>
                      <p className="text-xs text-orange-700 dark:text-orange-300">
                        Reset the app cache if you keep seeing update notifications after updating.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={handlePWAReset}
                      className="w-full"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reset App Cache
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Key className="h-4 w-4 sm:h-5 sm:w-5" />
                  Change Password
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Update your password to keep your account secure
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showPassword ? "text" : "password"}
                      value={formData.currentPassword}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          currentPassword: e.target.value,
                        }))
                      }
                      placeholder="Enter current password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    placeholder="Enter new password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    placeholder="Confirm new password"
                  />
                </div>

                <Button
                  onClick={changePassword}
                  disabled={saving}
                  className="w-full sm:w-fit"
                >
                  <Key className="h-4 w-4 mr-2" />
                  {saving ? "Changing..." : "Change Password"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Smartphone className="h-4 w-4 sm:h-5 sm:w-5" />
                  Active Sessions
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Manage devices where you're currently logged in
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    You can logout from all devices except this one for
                    security.
                  </p>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Smartphone className="h-4 w-4 mr-2" />
                        Logout All Devices
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Logout from all devices?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This will sign you out from all devices and browsers.
                          You'll need to login again on each device.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={async () => {
                            try {
                              await authService.logoutAll();
                              toast.success("Logged out from all devices");
                              navigate("/login");
                            } catch (error) {
                              toast.error("Failed to logout from all devices");
                            }
                          }}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Logout All
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Tab */}
          {/* <TabsContent value="data" className="space-y-4 sm:space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                                    <Download className="h-4 w-4 sm:h-5 sm:w-5" />
                                    Export Data
                                </CardTitle>
                                <CardDescription className="text-xs sm:text-sm">
                                    Download a copy of your data for backup or migration
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <p className="text-sm text-muted-foreground">
                                        Export includes all your expenses, categories, groups, and settings in JSON format.
                                    </p>
                                    <Button onClick={exportData} variant="outline" className="w-full sm:w-fit">
                                        <Download className="h-4 w-4 mr-2" />
                                        Export All Data
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-destructive/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-destructive">
                                    <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5" />
                                    Danger Zone
                                </CardTitle>
                                <CardDescription className="text-xs sm:text-sm">
                                    Irreversible actions that will permanently affect your account
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="p-4 border border-destructive/20 rounded-lg bg-destructive/5">
                                        <h4 className="font-medium text-destructive mb-2">Delete Account</h4>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Permanently delete your account and all associated data. This action cannot be undone.
                                        </p>
                                        
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="destructive" size="sm" className="w-full sm:w-auto">
                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                    Delete Account
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This action cannot be undone. This will permanently delete your account
                                                        and remove all your data from our servers.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={deleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                                        Delete Account
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent> */}
        </Tabs>
      </div>
    </AppSidebar>
  );
}
