import { useEffect, useState, useCallback } from "react";
import {
  Copy,
  Mail,
  RefreshCw,
  Save,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  BookOpen,
  Radio,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import apiClient from "@/services/api";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const GMAIL_FILTER_QUERY =
  'debited OR credited OR "UPI" OR "spent" OR "amount received" OR "payment of"';
const LOGS_PAGE_SIZE = 10;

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
}

const extractVerificationDetails = (reason: string | null) => {
  if (!reason) return { code: null, link: null };
  const codeMatch = reason.match(/Gmail confirmation code:\s*(\d{6,12})/i);
  const linkMatch = reason.match(/Link:\s*(https:\/\/[^\s|]+)/i);
  return {
    code: codeMatch ? codeMatch[1] : null,
    link: linkMatch ? linkMatch[1] : null,
  };
};

export function EmailImportSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);
  const [settings, setSettings] = useState<EmailImportSettingsData | null>(null);
  const [vpasInput, setVpasInput] = useState("");
  const [last4Input, setLast4Input] = useState("");

  // Paginated & filtered logs state
  const [logs, setLogs] = useState<EmailImportLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/webhooks/email-expense/settings");
      const data = res.data.data;
      setSettings(data);
      setVpasInput((data.own_vpas || []).join(", "));
      setLast4Input((data.own_account_last4 || []).join(", "));
    } catch {
      toast.error("Failed to load email import settings");
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = useCallback(async (silent = false) => {
    try {
      if (!silent) setLogsLoading(true);
      const res = await apiClient.get("/webhooks/email-expense/logs", {
        params: {
          page,
          limit: LOGS_PAGE_SIZE,
          status: statusFilter,
          search: debouncedSearch || undefined,
        },
      });
      const data = res.data.data;
      setLogs(data.logs || []);
      setTotalLogs(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch {
      if (!silent) toast.error("Failed to load email import logs");
    } finally {
      if (!silent) setLogsLoading(false);
    }
  }, [page, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    let eventSource: EventSource | null = null;

    if (token) {
      eventSource = new EventSource(
        `${API_BASE_URL}/webhooks/email-expense/stream?token=${encodeURIComponent(token)}`
      );
      eventSource.onopen = () => setLiveConnected(true);
      eventSource.onerror = () => setLiveConnected(false);
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "connected") {
            setLiveConnected(true);
          } else if (data.type === "email_import") {
            fetchLogs(true);
            if (data.status === "created") {
              toast.success(`New transaction imported: ${data.subject || "Email alert"}`);
            } else if (data.reason?.includes("Gmail confirmation")) {
              toast.info("Gmail verification email received! Click 'Open Confirmation Link' below.");
            }
          }
        } catch {
          // Ignore malformed ping frames
        }
      };
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchLogs(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      eventSource?.close();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fetchLogs]);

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
              Forward bank/UPI alerts to this unique address using the 2-minute setup guide below.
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
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
            How to Set Up Gmail Auto-Forwarding (2 Minutes)
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            One-time setup so your bank &amp; UPI emails automatically create transactions in Finoryx.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs sm:text-sm">
          <div className="rounded-lg border p-3 space-y-1.5">
            <p className="font-medium">Step 1: Add your Finoryx forwarding address in Gmail</p>
            <p className="text-muted-foreground">
              Open Gmail → <strong>Settings (⚙️) → See all settings → Forwarding and POP/IMAP → Add a forwarding address</strong>, paste your address above, and click <strong>Next → Proceed</strong>.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => copyText(settings.inbound_address, "Forwarding address")}
              className="gap-1.5 mt-1"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Forwarding Address
            </Button>
          </div>

          <div className="rounded-lg border p-3 space-y-1.5">
            <p className="font-medium">Step 2: Confirm permission right here</p>
            <p className="text-muted-foreground">
              Within a few seconds, Gmail's confirmation email will appear automatically in <strong>Recent Email Imports</strong> below with an <strong>Open Confirmation Link</strong> button (and code). Click it to verify!
            </p>
          </div>

          <div className="rounded-lg border p-3 space-y-2">
            <p className="font-medium">Step 3: Create a filter so only transaction emails forward</p>
            <p className="text-muted-foreground">
              In Gmail's search bar, click <strong>Show search options</strong> (sliders icon on the right), paste the query below into <strong>Has the words</strong>, click <strong>Create filter</strong>, check <strong>Forward it to</strong> your Finoryx address, and click <strong>Create filter</strong>.
            </p>
            <div className="flex gap-2">
              <Input value={GMAIL_FILTER_QUERY} readOnly className="font-mono text-xs" />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => copyText(GMAIL_FILTER_QUERY, "Gmail filter query")}
                className="gap-1.5 shrink-0"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Query
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-base sm:text-lg">Recent Email Imports</CardTitle>
                {liveConnected && (
                  <Badge variant="outline" className="gap-1 text-[10px] font-normal">
                    <Radio className="h-3 w-3 text-emerald-500 animate-pulse" />
                    Live
                  </Badge>
                )}
              </div>
              <CardDescription className="text-xs sm:text-sm">
                Latest bank and receipt emails processed for your account ({totalLogs} total)
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => fetchLogs()} disabled={logsLoading} className="gap-1.5 w-fit">
              <RefreshCw className={`h-3.5 w-3.5 ${logsLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search subject, sender, or reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs sm:text-sm h-9"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-40 h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="created">Created</SelectItem>
                <SelectItem value="skipped">Skipped</SelectItem>
                <SelectItem value="duplicate">Duplicate</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {logs.length === 0 ? (
            <p className="text-xs sm:text-sm text-muted-foreground py-4 text-center">
              {totalLogs === 0 && !debouncedSearch && statusFilter === "all"
                ? "No emails processed yet. Once an alert arrives, it will appear here automatically."
                : "No email logs match your current filter."}
            </p>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => {
                const verification = extractVerificationDetails(log.reason);
                return (
                  <div
                    key={log.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border p-3 text-xs sm:text-sm"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-medium truncate">{log.subject || "(No subject)"}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {log.from_email || "Unknown sender"}
                      </p>
                      {verification.link || verification.code ? (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {verification.link && (
                            <Button asChild size="sm" variant="default" className="h-7 text-xs gap-1.5">
                              <a href={verification.link} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-3 w-3" />
                                Open Confirmation Link
                              </a>
                            </Button>
                          )}
                          {verification.code && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1.5 font-mono"
                              onClick={() => copyText(verification.code!, "Confirmation code")}
                            >
                              <Copy className="h-3 w-3" />
                              Code: {verification.code}
                            </Button>
                          )}
                        </div>
                      ) : (
                        log.reason && (
                          <p className="text-xs text-muted-foreground break-all select-all">
                            {log.reason}
                          </p>
                        )
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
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
                );
              })}
            </div>
          )}

          {totalLogs > LOGS_PAGE_SIZE && (
            <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || logsLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 gap-1"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || logsLoading}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 gap-1"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
