import { useEffect, useState } from "react";
import { Copy, Mail, RefreshCw, Save, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import apiClient from "@/services/api";

interface EmailImportLog {
  id: string;
  from_email: string | null;
  subject: string | null;
  status: "created" | "duplicate" | "skipped" | "failed";
  reason: string | null;
  created_at: string;
}

interface EmailImportSettingsData {
  inbound_token: string;
  inbound_address: string;
  is_enabled: boolean;
  own_vpas: string[];
  own_account_last4: string[];
  own_name_keywords: string[];
  auto_skip_investments: boolean;
  auto_skip_refunds: boolean;
  logs: EmailImportLog[];
}

export function EmailImportSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [settings, setSettings] = useState<EmailImportSettingsData | null>(null);
  const [vpasInput, setVpasInput] = useState("");
  const [last4Input, setLast4Input] = useState("");

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/webhooks/email-expense/settings");
      const data: EmailImportSettingsData = res.data.data;
      setSettings(data);
      setVpasInput((data.own_vpas || []).join(", "));
      setLast4Input((data.own_account_last4 || []).join(", "));
    } catch {
      toast.error("Failed to load email import settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const copyText = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  const handleSave = async (overrides?: Partial<EmailImportSettingsData>) => {
    if (!settings) return;
    try {
      setSaving(true);
      const payload = {
        is_enabled: overrides?.is_enabled ?? settings.is_enabled,
        auto_skip_investments: overrides?.auto_skip_investments ?? settings.auto_skip_investments,
        auto_skip_refunds: overrides?.auto_skip_refunds ?? settings.auto_skip_refunds,
        own_vpas: vpasInput.split(",").map((s) => s.trim()).filter(Boolean),
        own_account_last4: last4Input.split(",").map((s) => s.trim()).filter(Boolean),
      };
      const res = await apiClient.put("/webhooks/email-expense/settings", payload);
      setSettings((prev) => (prev ? { ...prev, ...res.data.data } : res.data.data));
      toast.success("Email import settings saved");
    } catch {
      toast.error("Failed to save email import settings");
    } finally {
      setSaving(false);
    }
  };

  const handleRotateToken = async () => {
    try {
      setRotating(true);
      const res = await apiClient.post("/webhooks/email-expense/settings/rotate-token");
      setSettings((prev) => (prev ? { ...prev, ...res.data.data } : res.data.data));
      toast.success("Inbound token rotated");
    } catch {
      toast.error("Failed to rotate token");
    } finally {
      setRotating(false);
    }
  };

  if (loading || !settings) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Loading email sync settings...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
                Automatic Email Transaction Sync
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-1">
                Automatically create transactions whenever you receive bank, UPI, or merchant receipt emails.
              </CardDescription>
            </div>
            <Switch
              checked={settings.is_enabled}
              onCheckedChange={(checked) => {
                setSettings({ ...settings, is_enabled: checked });
                handleSave({ is_enabled: checked });
              }}
              disabled={saving}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs sm:text-sm">Your Forwarding Address</Label>
            <div className="flex gap-2">
              <Input value={settings.inbound_address} readOnly className="font-mono text-xs" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => copyText(settings.inbound_address, "Forwarding address")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Set a Gmail filter to auto-forward bank/UPI alerts to this address, or use your token below with Google Apps Script.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-xs sm:text-sm">User Inbound Token</Label>
            <div className="flex gap-2">
              <Input value={settings.inbound_token} readOnly className="font-mono text-xs" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => copyText(settings.inbound_token, "Inbound token")}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleRotateToken}
                disabled={rotating}
                className="gap-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${rotating ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Rotate</span>
              </Button>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="own-vpas" className="text-xs sm:text-sm">
                Your Own UPI IDs / VPAs (comma-separated)
              </Label>
              <Input
                id="own-vpas"
                placeholder="e.g. 9876543210@ybl, name@okhdfcbank"
                value={vpasInput}
                onChange={(e) => setVpasInput(e.target.value)}
                className="text-xs sm:text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Transfers to your own VPAs are skipped automatically so balances aren't double-counted.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="own-last4" className="text-xs sm:text-sm">
                Your Account Last 4 Digits (comma-separated)
              </Label>
              <Input
                id="own-last4"
                placeholder="e.g. 6219, 4823"
                value={last4Input}
                onChange={(e) => setLast4Input(e.target.value)}
                className="text-xs sm:text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Used to detect self-transfers between your own bank accounts.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-xs sm:text-sm">Skip Investment & SIP Emails</Label>
                <p className="text-xs text-muted-foreground">
                  Ignore mutual fund / SIP allotment emails (Groww, Zerodha Coin, Kuvera, etc.)
                </p>
              </div>
              <Switch
                checked={settings.auto_skip_investments}
                onCheckedChange={(checked) => setSettings({ ...settings, auto_skip_investments: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-xs sm:text-sm">Skip Refund & Return Emails</Label>
                <p className="text-xs text-muted-foreground">
                  Avoid auto-adding merchant refund notices as income without review
                </p>
              </div>
              <Switch
                checked={settings.auto_skip_refunds}
                onCheckedChange={(checked) => setSettings({ ...settings, auto_skip_refunds: checked })}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={() => handleSave()} disabled={saving} className="gap-2">
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Email Sync Rules"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base sm:text-lg">Recent Email Imports</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Latest bank and receipt emails processed for your account
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={fetchSettings} className="gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {settings.logs.length === 0 ? (
            <p className="text-xs sm:text-sm text-muted-foreground py-4 text-center">
              No emails processed yet. Once an alert arrives, it will appear here.
            </p>
          ) : (
            <div className="space-y-2">
              {settings.logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3 text-xs sm:text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{log.subject || "(No subject)"}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {log.from_email || "Unknown sender"}
                    </p>
                    {log.reason && (
                      <p className="text-xs text-muted-foreground break-all select-all mt-0.5">
                        {log.reason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={
                        log.status === "created"
                          ? "default"
                          : log.status === "failed"
                            ? "destructive"
                            : "secondary"
                      }
                      className="gap-1 capitalize"
                    >
                      {log.status === "created" && <CheckCircle2 className="h-3 w-3" />}
                      {log.status === "failed" && <AlertCircle className="h-3 w-3" />}
                      {(log.status === "skipped" || log.status === "duplicate") && (
                        <Clock className="h-3 w-3" />
                      )}
                      {log.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

