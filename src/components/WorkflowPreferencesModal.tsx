import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWorkflowPreferences, WorkflowPreferences } from "@/hooks/useWorkflowPreferences";
import { Loader2, Mail, Bell, Calendar, Users } from "lucide-react";

interface WorkflowPreferencesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

const HOURS = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: `${i.toString().padStart(2, "0")}:00 UTC`,
}));

const DAYS_OF_MONTH = Array.from({ length: 28 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1}${getOrdinalSuffix(i + 1)}`,
}));

function getOrdinalSuffix(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

export function WorkflowPreferencesModal({
  open,
  onOpenChange,
}: WorkflowPreferencesModalProps) {
  const { preferences, isLoading, updatePreferences, isUpdating } = useWorkflowPreferences();
  const [localPrefs, setLocalPrefs] = useState<Partial<WorkflowPreferences>>({});

  useEffect(() => {
    if (preferences) {
      setLocalPrefs(preferences);
    }
  }, [preferences]);

  const handleSave = () => {
    updatePreferences(localPrefs);
  };

  const updateLocal = (key: keyof WorkflowPreferences, value: any) => {
    setLocalPrefs((prev) => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Workflow Schedule Preferences</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Weekly Budget Summary */}
          <div className="space-y-4 p-4 rounded-lg border bg-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <Label className="text-base font-medium">Weekly Budget Summary</Label>
              </div>
              <Switch
                checked={localPrefs.weekly_summary_enabled ?? true}
                onCheckedChange={(v) => updateLocal("weekly_summary_enabled", v)}
              />
            </div>
            {localPrefs.weekly_summary_enabled && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Day</Label>
                  <Select
                    value={String(localPrefs.weekly_summary_day ?? 1)}
                    onValueChange={(v) => updateLocal("weekly_summary_day", parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS_OF_WEEK.map((d) => (
                        <SelectItem key={d.value} value={String(d.value)}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Time</Label>
                  <Select
                    value={String(localPrefs.weekly_summary_hour ?? 9)}
                    onValueChange={(v) => updateLocal("weekly_summary_hour", parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HOURS.map((h) => (
                        <SelectItem key={h.value} value={String(h.value)}>
                          {h.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Monthly Report */}
          <div className="space-y-4 p-4 rounded-lg border bg-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <Label className="text-base font-medium">Monthly Spending Report</Label>
              </div>
              <Switch
                checked={localPrefs.monthly_report_enabled ?? true}
                onCheckedChange={(v) => updateLocal("monthly_report_enabled", v)}
              />
            </div>
            {localPrefs.monthly_report_enabled && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Day of Month</Label>
                  <Select
                    value={String(localPrefs.monthly_report_day ?? 1)}
                    onValueChange={(v) => updateLocal("monthly_report_day", parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS_OF_MONTH.map((d) => (
                        <SelectItem key={d.value} value={String(d.value)}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Time</Label>
                  <Select
                    value={String(localPrefs.monthly_report_hour ?? 9)}
                    onValueChange={(v) => updateLocal("monthly_report_hour", parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HOURS.map((h) => (
                        <SelectItem key={h.value} value={String(h.value)}>
                          {h.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Budget Alerts */}
          <div className="space-y-4 p-4 rounded-lg border bg-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <Label className="text-base font-medium">Budget Alerts</Label>
              </div>
              <Switch
                checked={localPrefs.budget_alert_enabled ?? true}
                onCheckedChange={(v) => updateLocal("budget_alert_enabled", v)}
              />
            </div>
            {localPrefs.budget_alert_enabled && (
              <div className="space-y-3">
                <Label className="text-sm text-muted-foreground">
                  Alert when spending exceeds: {localPrefs.budget_alert_threshold ?? 80}%
                </Label>
                <Slider
                  value={[localPrefs.budget_alert_threshold ?? 80]}
                  onValueChange={([v]) => updateLocal("budget_alert_threshold", v)}
                  min={50}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Group Settlement Reminders */}
          <div className="space-y-4 p-4 rounded-lg border bg-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <Label className="text-base font-medium">Group Settlement Reminders</Label>
              </div>
              <Switch
                checked={localPrefs.group_reminder_enabled ?? true}
                onCheckedChange={(v) => updateLocal("group_reminder_enabled", v)}
              />
            </div>
            {localPrefs.group_reminder_enabled && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Day</Label>
                  <Select
                    value={String(localPrefs.group_reminder_day ?? 5)}
                    onValueChange={(v) => updateLocal("group_reminder_day", parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS_OF_WEEK.map((d) => (
                        <SelectItem key={d.value} value={String(d.value)}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Time</Label>
                  <Select
                    value={String(localPrefs.group_reminder_hour ?? 10)}
                    onValueChange={(v) => updateLocal("group_reminder_hour", parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HOURS.map((h) => (
                        <SelectItem key={h.value} value={String(h.value)}>
                          {h.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isUpdating}>
            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Preferences
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
