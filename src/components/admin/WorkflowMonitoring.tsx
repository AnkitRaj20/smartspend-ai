import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Play, Clock, CheckCircle2, XCircle, Zap } from "lucide-react";
import { triggerCronJob, CRON_JOBS } from "@/lib/inngest";
import { toast } from "sonner";

interface WorkflowMonitoringProps {
  auditLogs?: Array<{
    id: string;
    action: string;
    entity_type: string;
    created_at: string;
    details: unknown;
  }>;
}

export function WorkflowMonitoring({ auditLogs }: WorkflowMonitoringProps) {
  const [runningJobs, setRunningJobs] = useState<Set<string>>(new Set());

  // Filter for workflow-related audit logs
  const workflowLogs = auditLogs?.filter(
    (log) =>
      log.action.startsWith("cron_") ||
      log.action === "budget_alert_sent" ||
      log.action === "welcome_email_sent"
  );

  const handleTriggerJob = async (jobId: string) => {
    setRunningJobs((prev) => new Set([...prev, jobId]));
    
    try {
      const result = await triggerCronJob(jobId);
      
      if (result.success) {
        toast.success(`Job "${jobId}" completed successfully`, {
          description: result.data ? JSON.stringify(result.data) : undefined,
        });
      } else {
        toast.error(`Job "${jobId}" failed`, {
          description: result.error,
        });
      }
    } catch (error) {
      toast.error("Failed to trigger job", {
        description: (error as Error).message,
      });
    } finally {
      setRunningJobs((prev) => {
        const next = new Set(prev);
        next.delete(jobId);
        return next;
      });
    }
  };

  const getStatusFromAction = (action: string) => {
    if (action.includes("error")) {
      return { variant: "destructive" as const, icon: XCircle, label: "Failed" };
    }
    return { variant: "default" as const, icon: CheckCircle2, label: "Success" };
  };

  return (
    <div className="space-y-6">
      {/* Scheduled Jobs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Scheduled Workflows
          </CardTitle>
          <CardDescription>
            Automated background jobs running on schedule. You can trigger them manually for testing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {CRON_JOBS.map((job) => (
              <Card key={job.id} className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="font-medium">{job.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {job.description}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {job.schedule}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTriggerJob(job.id)}
                      disabled={runningJobs.has(job.id)}
                    >
                      {runningJobs.has(job.id) ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-1" />
                          Run
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Workflow Executions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Recent Workflow Executions
          </CardTitle>
          <CardDescription>
            History of automated job executions and event-driven workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          {workflowLogs && workflowLogs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflowLogs.slice(0, 20).map((log) => {
                  const status = getStatusFromAction(log.action);
                  const StatusIcon = status.icon;
                  const details = log.details as Record<string, unknown> | null;
                  
                  return (
                    <TableRow key={log.id}>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(log.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-medium">
                        {log.action.replace(/_/g, " ").replace(/^cron /, "")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant} className="flex items-center gap-1 w-fit">
                          <StatusIcon className="h-3 w-3" />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        {details ? (
                          <div className="text-xs text-muted-foreground space-y-0.5">
                            {details.processed_count !== undefined && (
                              <p>Processed: {String(details.processed_count)}</p>
                            )}
                            {details.emails_sent !== undefined && (
                              <p>Emails sent: {String(details.emails_sent)}</p>
                            )}
                            {details.reminders_sent !== undefined && (
                              <p>Reminders sent: {String(details.reminders_sent)}</p>
                            )}
                            {details.percent_used !== undefined && (
                              <p>Budget used: {String(details.percent_used)}%</p>
                            )}
                            {details.error && (
                              <p className="text-destructive">{String(details.error)}</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No workflow executions yet. Trigger a job above to test.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
