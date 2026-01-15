import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { User, Bell, Palette, Shield, Save, Loader2, Workflow } from "lucide-react";
import { WorkflowPreferencesModal } from "@/components/WorkflowPreferencesModal";
import { useWorkflowPreferences } from "@/hooks/useWorkflowPreferences";

const Settings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Profile state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  
  // Notification preferences (stored locally for now)
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    budgetWarnings: true,
    weeklyReports: false,
    groupUpdates: true,
    recurringReminders: true,
  });
  
  // Preferences
  const [preferences, setPreferences] = useState({
    darkMode: false,
    compactView: false,
    showCents: true,
  });

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    
    fetchProfile();
    loadLocalPreferences();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user?.id)
        .single();

      if (error) throw error;

      if (data) {
        setFullName(data.full_name || "");
        setEmail(data.email || user?.email || "");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadLocalPreferences = () => {
    const savedNotifications = localStorage.getItem("notification_preferences");
    const savedPreferences = localStorage.getItem("app_preferences");
    
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = () => {
    localStorage.setItem("notification_preferences", JSON.stringify(notifications));
    toast.success("Notification preferences saved");
  };

  const handleSavePreferences = () => {
    localStorage.setItem("app_preferences", JSON.stringify(preferences));
    
    // Apply dark mode preference
    if (preferences.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    
    toast.success("Preferences saved");
  };

  if (loading) {
    return (
      <AppSidebar>
        <main className="flex-1 p-6">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </main>
      </AppSidebar>
    );
  }

  return (
    <AppSidebar>
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground mt-1">
              Manage your profile, preferences, and notifications
            </p>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Notifications
              </TabsTrigger>
              <TabsTrigger value="workflows" className="flex items-center gap-2">
                <Workflow className="h-4 w-4" />
                Workflows
              </TabsTrigger>
              <TabsTrigger value="preferences" className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Display
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal information and account details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">
                        Email cannot be changed
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      Account Security
                    </h3>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="text-sm text-muted-foreground">
                        Your account is secured with email authentication. 
                        To change your password, use the password reset option on the login page.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleSaveProfile} disabled={saving}>
                      {saving ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Save Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Notification Preferences
                  </CardTitle>
                  <CardDescription>
                    Choose what notifications you want to receive
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Email Alerts</Label>
                        <p className="text-sm text-muted-foreground">
                          Receive important account alerts via email
                        </p>
                      </div>
                      <Switch
                        checked={notifications.emailAlerts}
                        onCheckedChange={(checked) =>
                          setNotifications({ ...notifications, emailAlerts: checked })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Budget Warnings</Label>
                        <p className="text-sm text-muted-foreground">
                          Get notified when approaching budget limits
                        </p>
                      </div>
                      <Switch
                        checked={notifications.budgetWarnings}
                        onCheckedChange={(checked) =>
                          setNotifications({ ...notifications, budgetWarnings: checked })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Weekly Reports</Label>
                        <p className="text-sm text-muted-foreground">
                          Receive weekly spending summary reports
                        </p>
                      </div>
                      <Switch
                        checked={notifications.weeklyReports}
                        onCheckedChange={(checked) =>
                          setNotifications({ ...notifications, weeklyReports: checked })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Group Updates</Label>
                        <p className="text-sm text-muted-foreground">
                          Notifications for group expense activities
                        </p>
                      </div>
                      <Switch
                        checked={notifications.groupUpdates}
                        onCheckedChange={(checked) =>
                          setNotifications({ ...notifications, groupUpdates: checked })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Recurring Reminders</Label>
                        <p className="text-sm text-muted-foreground">
                          Reminders for upcoming recurring expenses
                        </p>
                      </div>
                      <Switch
                        checked={notifications.recurringReminders}
                        onCheckedChange={(checked) =>
                          setNotifications({ ...notifications, recurringReminders: checked })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleSaveNotifications}>
                      <Save className="h-4 w-4 mr-2" />
                      Save Notifications
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Workflows Tab */}
            <TabsContent value="workflows">
              <WorkflowScheduleSettings />
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5 text-primary" />
                    Display Preferences
                  </CardTitle>
                  <CardDescription>
                    Customize how the app looks and feels
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Dark Mode</Label>
                        <p className="text-sm text-muted-foreground">
                          Switch to dark theme for better visibility at night
                        </p>
                      </div>
                      <Switch
                        checked={preferences.darkMode}
                        onCheckedChange={(checked) =>
                          setPreferences({ ...preferences, darkMode: checked })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Compact View</Label>
                        <p className="text-sm text-muted-foreground">
                          Show more items with less spacing
                        </p>
                      </div>
                      <Switch
                        checked={preferences.compactView}
                        onCheckedChange={(checked) =>
                          setPreferences({ ...preferences, compactView: checked })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Show Cents</Label>
                        <p className="text-sm text-muted-foreground">
                          Display decimal values in currency amounts
                        </p>
                      </div>
                      <Switch
                        checked={preferences.showCents}
                        onCheckedChange={(checked) =>
                          setPreferences({ ...preferences, showCents: checked })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleSavePreferences}>
                      <Save className="h-4 w-4 mr-2" />
                      Save Preferences
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </AppSidebar>
  );
};

// Workflow Schedule Settings Component
function WorkflowScheduleSettings() {
  const { preferences, isLoading, updatePreferences, isUpdating } = useWorkflowPreferences();
  const [showModal, setShowModal] = useState(false);

  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Workflow className="h-5 w-5 text-primary" />
            Workflow Schedule Settings
          </CardTitle>
          <CardDescription>
            Configure when you receive automated emails and reports
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Weekly Summary */}
          <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
            <div className="space-y-1">
              <Label className="text-base font-medium">Weekly Budget Summary</Label>
              <p className="text-sm text-muted-foreground">
                {preferences?.weekly_summary_enabled 
                  ? `Every ${DAYS[preferences.weekly_summary_day]} at ${String(preferences.weekly_summary_hour).padStart(2, "0")}:00 UTC`
                  : "Disabled"}
              </p>
            </div>
            <Switch
              checked={preferences?.weekly_summary_enabled ?? true}
              onCheckedChange={(v) => updatePreferences({ weekly_summary_enabled: v })}
              disabled={isUpdating}
            />
          </div>

          {/* Monthly Report */}
          <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
            <div className="space-y-1">
              <Label className="text-base font-medium">Monthly Spending Report</Label>
              <p className="text-sm text-muted-foreground">
                {preferences?.monthly_report_enabled 
                  ? `Day ${preferences.monthly_report_day} of each month at ${String(preferences.monthly_report_hour).padStart(2, "0")}:00 UTC`
                  : "Disabled"}
              </p>
            </div>
            <Switch
              checked={preferences?.monthly_report_enabled ?? true}
              onCheckedChange={(v) => updatePreferences({ monthly_report_enabled: v })}
              disabled={isUpdating}
            />
          </div>

          {/* Budget Alerts */}
          <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
            <div className="space-y-1">
              <Label className="text-base font-medium">Budget Alerts</Label>
              <p className="text-sm text-muted-foreground">
                {preferences?.budget_alert_enabled 
                  ? `Alert when spending exceeds ${preferences.budget_alert_threshold}%`
                  : "Disabled"}
              </p>
            </div>
            <Switch
              checked={preferences?.budget_alert_enabled ?? true}
              onCheckedChange={(v) => updatePreferences({ budget_alert_enabled: v })}
              disabled={isUpdating}
            />
          </div>

          {/* Group Reminders */}
          <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
            <div className="space-y-1">
              <Label className="text-base font-medium">Group Settlement Reminders</Label>
              <p className="text-sm text-muted-foreground">
                {preferences?.group_reminder_enabled 
                  ? `Every ${DAYS[preferences.group_reminder_day]} at ${String(preferences.group_reminder_hour).padStart(2, "0")}:00 UTC`
                  : "Disabled"}
              </p>
            </div>
            <Switch
              checked={preferences?.group_reminder_enabled ?? true}
              onCheckedChange={(v) => updatePreferences({ group_reminder_enabled: v })}
              disabled={isUpdating}
            />
          </div>

          <Separator />

          <div className="flex justify-end">
            <Button onClick={() => setShowModal(true)}>
              Configure Schedules
            </Button>
          </div>
        </CardContent>
      </Card>

      <WorkflowPreferencesModal open={showModal} onOpenChange={setShowModal} />
    </>
  );
}

export default Settings;
