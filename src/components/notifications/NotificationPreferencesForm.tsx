import { Bell, Mail, Smartphone, AlertTriangle, Calendar, Users, RefreshCw } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNotifications } from "@/hooks/useNotifications";
import { Badge } from "@/components/ui/badge";

export const NotificationPreferencesForm = () => {
  const { 
    preferences, 
    updatePreferences, 
    pushPermission, 
    requestPushPermission 
  } = useNotifications();

  const handlePushToggle = async (enabled: boolean) => {
    if (enabled && pushPermission !== "granted") {
      const result = await requestPushPermission();
      if (result !== "granted") {
        return; // Don't enable if permission denied
      }
    }
    updatePreferences({ pushEnabled: enabled });
  };

  return (
    <div className="space-y-6">
      {/* Channels */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Notification Channels</CardTitle>
          <CardDescription>
            Choose how you want to receive notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-muted-foreground" />
              <div>
                <Label htmlFor="push-enabled" className="font-medium">Push Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive notifications on your device
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {pushPermission === "denied" && (
                <Badge variant="destructive" className="text-xs">Blocked</Badge>
              )}
              {pushPermission === "default" && preferences.pushEnabled && (
                <Button size="sm" variant="outline" onClick={requestPushPermission}>
                  Enable
                </Button>
              )}
              <Switch
                id="push-enabled"
                checked={preferences.pushEnabled && pushPermission === "granted"}
                onCheckedChange={handlePushToggle}
                disabled={pushPermission === "denied"}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div>
                <Label htmlFor="inapp-enabled" className="font-medium">In-App Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Show notifications within the app
                </p>
              </div>
            </div>
            <Switch
              id="inapp-enabled"
              checked={preferences.inAppEnabled}
              onCheckedChange={(checked) => updatePreferences({ inAppEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-muted-foreground" />
              <div>
                <Label htmlFor="email-enabled" className="font-medium">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive notifications via email
                </p>
              </div>
            </div>
            <Switch
              id="email-enabled"
              checked={preferences.emailEnabled}
              onCheckedChange={(checked) => updatePreferences({ emailEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Types */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Notification Types</CardTitle>
          <CardDescription>
            Choose which notifications you want to receive
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <div>
                <Label htmlFor="budget-alerts" className="font-medium">Budget Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Alert when approaching or exceeding budget
                </p>
              </div>
            </div>
            <Switch
              id="budget-alerts"
              checked={preferences.budgetAlerts}
              onCheckedChange={(checked) => updatePreferences({ budgetAlerts: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-primary" />
              <div>
                <Label htmlFor="weekly-summary" className="font-medium">Weekly Summary</Label>
                <p className="text-sm text-muted-foreground">
                  Receive weekly spending summary
                </p>
              </div>
            </div>
            <Switch
              id="weekly-summary"
              checked={preferences.weeklySummary}
              onCheckedChange={(checked) => updatePreferences({ weeklySummary: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-primary" />
              <div>
                <Label htmlFor="monthly-report" className="font-medium">Monthly Report</Label>
                <p className="text-sm text-muted-foreground">
                  Receive detailed monthly report
                </p>
              </div>
            </div>
            <Switch
              id="monthly-report"
              checked={preferences.monthlyReport}
              onCheckedChange={(checked) => updatePreferences({ monthlyReport: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-primary" />
              <div>
                <Label htmlFor="group-reminders" className="font-medium">Group Reminders</Label>
                <p className="text-sm text-muted-foreground">
                  Reminders for group settlements
                </p>
              </div>
            </div>
            <Switch
              id="group-reminders"
              checked={preferences.groupReminders}
              onCheckedChange={(checked) => updatePreferences({ groupReminders: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-muted-foreground" />
              <div>
                <Label htmlFor="sync-notifications" className="font-medium">Sync Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Updates about expense sync status
                </p>
              </div>
            </div>
            <Switch
              id="sync-notifications"
              checked={preferences.syncNotifications}
              onCheckedChange={(checked) => updatePreferences({ syncNotifications: checked })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
