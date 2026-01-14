import { supabase } from "@/integrations/supabase/client";

/**
 * Send an event to the Inngest edge function for processing
 */
export async function sendInngestEvent(
  eventName: string,
  data: Record<string, unknown>
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: result, error } = await supabase.functions.invoke("inngest", {
      body: {
        event: {
          name: eventName,
          data,
          ts: Date.now(),
        },
      },
    });

    if (error) {
      console.error("Failed to send Inngest event:", error);
      return { success: false, error: error.message };
    }

    return { success: true, ...result };
  } catch (error) {
    console.error("Error sending Inngest event:", error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Trigger a cron job manually (for admin testing)
 */
export async function triggerCronJob(
  functionId: string
): Promise<{ success: boolean; error?: string; data?: unknown }> {
  try {
    const { data, error } = await supabase.functions.invoke("inngest", {
      body: {
        function: functionId,
      },
    });

    if (error) {
      console.error("Failed to trigger cron job:", error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error triggering cron job:", error);
    return { success: false, error: (error as Error).message };
  }
}

// Available cron jobs for manual triggering
export const CRON_JOBS = [
  {
    id: "process-recurring-expenses",
    name: "Process Recurring Expenses",
    description: "Process all due recurring expenses/income",
    schedule: "Daily at 6:00 AM UTC",
  },
  {
    id: "weekly-budget-summary",
    name: "Weekly Budget Summary",
    description: "Send weekly spending summary emails to all users",
    schedule: "Mondays at 9:00 AM UTC",
  },
  {
    id: "monthly-spending-report",
    name: "Monthly Spending Report",
    description: "Send monthly spending reports to all users",
    schedule: "1st of month at 9:00 AM UTC",
  },
  {
    id: "group-settlement-reminder",
    name: "Group Settlement Reminders",
    description: "Send settlement reminders to group members with outstanding balances",
    schedule: "Fridays at 10:00 AM UTC",
  },
] as const;
