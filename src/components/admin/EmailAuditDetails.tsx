import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Copy, Check, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface EmailResult {
  email: string;
  success: boolean;
  message_id?: string;
  error?: string;
  timestamp: string;
}

interface EmailAuditDetailsProps {
  details: {
    subject?: string;
    from?: string;
    recipients_count?: number;
    success_count?: number;
    failure_count?: number;
    overall_success?: boolean;
    sent_at?: string;
    results?: EmailResult[];
    // Legacy fields
    recipients?: number;
  };
}

export const EmailAuditDetails = ({ details }: EmailAuditDetailsProps) => {
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyMessageId = (messageId: string) => {
    navigator.clipboard.writeText(messageId);
    setCopiedId(messageId);
    toast.success("Message ID copied");
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Handle legacy format (just recipients count)
  if (!details.results) {
    return (
      <span className="text-muted-foreground text-sm">
        {details.recipients || details.recipients_count || 0} recipient(s) • {details.subject || "No subject"}
      </span>
    );
  }

  const successCount = details.success_count ?? details.results.filter((r) => r.success).length;
  const failureCount = details.failure_count ?? details.results.filter((r) => !r.success).length;

  return (
    <div className="space-y-2">
      {/* Summary row */}
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant={details.overall_success ? "default" : "destructive"} className="text-xs">
          {details.overall_success ? "Success" : "Partial Failure"}
        </Badge>
        <span className="text-sm text-muted-foreground">
          {successCount}/{details.results.length} sent
        </span>
        {failureCount > 0 && (
          <Badge variant="outline" className="text-xs text-destructive border-destructive">
            {failureCount} failed
          </Badge>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3 w-3 mr-1" />
              Hide
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3 mr-1" />
              Details
            </>
          )}
        </Button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="bg-muted/50 rounded-md p-3 space-y-3 text-sm">
          {/* Email info */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Mail className="h-3 w-3 text-muted-foreground" />
              <span className="font-medium">Subject:</span>
              <span className="text-muted-foreground">{details.subject || "—"}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium ml-5">From:</span>
              <span className="text-muted-foreground">{details.from || "—"}</span>
            </div>
          </div>

          {/* Per-recipient results */}
          <div className="space-y-2">
            <span className="font-medium text-xs uppercase text-muted-foreground">Recipients</span>
            <div className="space-y-1">
              {details.results.map((result, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 py-1 px-2 rounded bg-background text-xs"
                >
                  {result.success ? (
                    <CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-3 w-3 text-destructive flex-shrink-0" />
                  )}
                  <span className="font-mono flex-1 truncate">{result.email}</span>
                  {result.success && result.message_id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-5 px-1 text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => copyMessageId(result.message_id!)}
                    >
                      {copiedId === result.message_id ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span className="ml-1 font-mono">{result.message_id.slice(0, 8)}...</span>
                    </Button>
                  )}
                  {!result.success && result.error && (
                    <span className="text-destructive truncate max-w-[150px]" title={result.error}>
                      {result.error}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
