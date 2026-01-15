import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-inngest-signature, x-inngest-env",
  "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
};

// Initialize Resend for sending emails
const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Supabase client with service role for admin operations
const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

// Types for our functions
interface InngestEvent {
  name: string;
  data: Record<string, unknown>;
  ts?: number;
  id?: string;
}

interface CronContext {
  cron: string;
}

// Helper to log to audit_logs
async function logToAudit(action: string, entityType: string, details: Record<string, unknown>) {
  try {
    await supabaseAdmin.from("audit_logs").insert({
      action,
      entity_type: entityType,
      details,
    });
  } catch (error) {
    console.error("Failed to log to audit:", error);
  }
}

// ============================================================
// SCHEDULED FUNCTIONS (Cron Jobs)
// ============================================================

// Daily at 6:00 AM UTC - Process recurring expenses
async function processRecurringExpenses() {
  console.log("[CRON] Processing recurring expenses...");
  
  try {
    const { data, error } = await supabaseAdmin.rpc("process_recurring_expenses");
    
    if (error) throw error;
    
    const count = data || 0;
    console.log(`[CRON] Processed ${count} recurring expenses`);
    
    await logToAudit("cron_recurring_expenses", "system", {
      processed_count: count,
      executed_at: new Date().toISOString(),
    });
    
    return { success: true, processed: count };
  } catch (error: unknown) {
    const err = error as Error;
    console.error("[CRON] Error processing recurring expenses:", err);
    await logToAudit("cron_recurring_expenses_error", "system", {
      error: err.message,
      executed_at: new Date().toISOString(),
    });
    throw error;
  }
}

// Helper to check if user should receive notification based on preferences
async function getUserPreferences(userId: string) {
  const { data } = await supabaseAdmin
    .from("workflow_preferences")
    .select("*")
    .eq("user_id", userId)
    .single();
  return data;
}

// Weekly - Send budget summaries (respects user day/time preferences)
async function sendWeeklyBudgetSummary() {
  console.log("[CRON] Sending weekly budget summaries...");
  
  const currentDay = new Date().getUTCDay(); // 0-6 (Sunday-Saturday)
  const currentHour = new Date().getUTCHours();
  
  try {
    // Get all users with their budget limits and emails
    const { data: users, error: usersError } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name");
    
    if (usersError) throw usersError;
    
    let sentCount = 0;
    let skippedCount = 0;
    const results: Array<{ email: string; success: boolean; skipped?: boolean; reason?: string; error?: string }> = [];
    
    for (const user of users || []) {
      if (!user.email) continue;
      
      // Check user preferences
      const prefs = await getUserPreferences(user.id);
      
      // Skip if disabled or not the right day/hour
      if (prefs) {
        if (!prefs.weekly_summary_enabled) {
          results.push({ email: user.email, success: true, skipped: true, reason: "disabled" });
          skippedCount++;
          continue;
        }
        // Only send if it's the user's preferred day and hour (with 1-hour tolerance)
        if (prefs.weekly_summary_day !== currentDay) {
          results.push({ email: user.email, success: true, skipped: true, reason: "wrong_day" });
          skippedCount++;
          continue;
        }
        if (Math.abs(prefs.weekly_summary_hour - currentHour) > 1) {
          results.push({ email: user.email, success: true, skipped: true, reason: "wrong_hour" });
          skippedCount++;
          continue;
        }
      }
      
      // Get user's budget limit
      const { data: budget } = await supabaseAdmin
        .from("budget_limits")
        .select("weekly_limit, monthly_limit")
        .eq("user_id", user.id)
        .single();
      
      // Get this week's expenses
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - 7);
      
      const { data: expenses } = await supabaseAdmin
        .from("expenses")
        .select("amount")
        .eq("user_id", user.id)
        .gte("date", weekStart.toISOString().split("T")[0]);
      
      const weeklySpent = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
      const weeklyLimit = budget?.weekly_limit || 0;
      const percentUsed = weeklyLimit > 0 ? Math.round((weeklySpent / weeklyLimit) * 100) : 0;
      
      try {
        await resend.emails.send({
          from: "SpendWise <noreply@resend.dev>",
          to: [user.email],
          subject: "Your Weekly Spending Summary",
          html: `
            <h1>Weekly Spending Summary</h1>
            <p>Hi ${user.full_name || "there"},</p>
            <p>Here's your spending summary for the past week:</p>
            <ul>
              <li><strong>Spent:</strong> $${weeklySpent.toFixed(2)}</li>
              <li><strong>Budget:</strong> $${weeklyLimit.toFixed(2)}</li>
              <li><strong>Used:</strong> ${percentUsed}%</li>
            </ul>
            <p>${percentUsed > 100 ? "⚠️ You've exceeded your weekly budget!" : percentUsed > 80 ? "⚠️ You're close to your weekly limit!" : "✅ You're on track with your budget!"}</p>
            <p>Keep tracking your expenses to stay on top of your finances!</p>
          `,
        });
        results.push({ email: user.email, success: true });
        sentCount++;
      } catch (emailError: unknown) {
        results.push({ email: user.email, success: false, error: (emailError as Error).message });
      }
    }
    
    await logToAudit("cron_weekly_summary", "system", {
      total_users: users?.length || 0,
      emails_sent: sentCount,
      skipped: skippedCount,
      results,
      executed_at: new Date().toISOString(),
    });
    
    return { success: true, sent: sentCount, skipped: skippedCount };
  } catch (error: unknown) {
    const err = error as Error;
    console.error("[CRON] Error sending weekly summaries:", err);
    await logToAudit("cron_weekly_summary_error", "system", {
      error: err.message,
      executed_at: new Date().toISOString(),
    });
    throw error;
  }
}

// Monthly - Send monthly spending reports (respects user day/hour preferences)
async function sendMonthlySpendingReport() {
  console.log("[CRON] Sending monthly spending reports...");
  
  const currentDay = new Date().getUTCDate(); // 1-31
  const currentHour = new Date().getUTCHours();
  
  try {
    const { data: users, error: usersError } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name");
    
    if (usersError) throw usersError;
    
    let sentCount = 0;
    let skippedCount = 0;
    const results: Array<{ email: string; success: boolean; skipped?: boolean; reason?: string; error?: string }> = [];
    
    // Get last month's date range
    const now = new Date();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    
    for (const user of users || []) {
      if (!user.email) continue;
      
      // Check user preferences
      const prefs = await getUserPreferences(user.id);
      
      if (prefs) {
        if (!prefs.monthly_report_enabled) {
          results.push({ email: user.email, success: true, skipped: true, reason: "disabled" });
          skippedCount++;
          continue;
        }
        if (prefs.monthly_report_day !== currentDay) {
          results.push({ email: user.email, success: true, skipped: true, reason: "wrong_day" });
          skippedCount++;
          continue;
        }
        if (Math.abs(prefs.monthly_report_hour - currentHour) > 1) {
          results.push({ email: user.email, success: true, skipped: true, reason: "wrong_hour" });
          skippedCount++;
          continue;
        }
      }
      
      // Get last month's expenses by category
      const { data: expenses } = await supabaseAdmin
        .from("expenses")
        .select("amount, category_id, categories(name)")
        .eq("user_id", user.id)
        .gte("date", lastMonthStart.toISOString().split("T")[0])
        .lte("date", lastMonthEnd.toISOString().split("T")[0]);
      
      const totalSpent = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
      
      // Group by category
      const byCategory: Record<string, number> = {};
      for (const exp of expenses || []) {
        const catName = (exp.categories as any)?.name || "Uncategorized";
        byCategory[catName] = (byCategory[catName] || 0) + exp.amount;
      }
      
      const categoryBreakdown = Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1])
        .map(([cat, amt]) => `<li>${cat}: $${amt.toFixed(2)}</li>`)
        .join("");
      
      try {
        await resend.emails.send({
          from: "SpendWise <noreply@resend.dev>",
          to: [user.email],
          subject: `Your ${lastMonthStart.toLocaleString("default", { month: "long" })} Spending Report`,
          html: `
            <h1>Monthly Spending Report</h1>
            <p>Hi ${user.full_name || "there"},</p>
            <p>Here's your spending report for ${lastMonthStart.toLocaleString("default", { month: "long", year: "numeric" })}:</p>
            <h2>Total Spent: $${totalSpent.toFixed(2)}</h2>
            <h3>By Category:</h3>
            <ul>${categoryBreakdown || "<li>No expenses recorded</li>"}</ul>
            <p>Keep up the great work tracking your finances!</p>
          `,
        });
        results.push({ email: user.email, success: true });
        sentCount++;
      } catch (emailError: unknown) {
        results.push({ email: user.email, success: false, error: (emailError as Error).message });
      }
    }
    
    await logToAudit("cron_monthly_report", "system", {
      month: lastMonthStart.toLocaleString("default", { month: "long", year: "numeric" }),
      total_users: users?.length || 0,
      emails_sent: sentCount,
      skipped: skippedCount,
      results,
      executed_at: new Date().toISOString(),
    });
    
    return { success: true, sent: sentCount, skipped: skippedCount };
  } catch (error: unknown) {
    const err = error as Error;
    console.error("[CRON] Error sending monthly reports:", err);
    await logToAudit("cron_monthly_report_error", "system", {
      error: err.message,
      executed_at: new Date().toISOString(),
    });
    throw error;
  }
}

// Weekly - Send group settlement reminders (respects user day/hour preferences)
async function sendGroupSettlementReminders() {
  console.log("[CRON] Sending group settlement reminders...");
  
  const currentDay = new Date().getUTCDay();
  const currentHour = new Date().getUTCHours();
  
  try {
    // Get all groups with members who have negative balances
    const { data: groups, error: groupsError } = await supabaseAdmin
      .from("groups")
      .select("id, name")
      .eq("is_archived", false);
    
    if (groupsError) throw groupsError;
    
    let remindersSent = 0;
    let skippedCount = 0;
    const results: Array<{ group: string; member: string; success: boolean; skipped?: boolean; reason?: string; error?: string }> = [];
    
    for (const group of groups || []) {
      // Get balances for this group
      const { data: balances } = await supabaseAdmin.rpc("get_group_balances", {
        _group_id: group.id,
      });
      
      for (const member of balances || []) {
        // Only send to members with negative balance (they owe money)
        if (member.balance >= 0 || !member.email) continue;
        
        // Check user preferences if user is linked
        if (member.user_id) {
          const prefs = await getUserPreferences(member.user_id);
          if (prefs) {
            if (!prefs.group_reminder_enabled) {
              results.push({ group: group.name, member: member.email, success: true, skipped: true, reason: "disabled" });
              skippedCount++;
              continue;
            }
            if (prefs.group_reminder_day !== currentDay) {
              results.push({ group: group.name, member: member.email, success: true, skipped: true, reason: "wrong_day" });
              skippedCount++;
              continue;
            }
            if (Math.abs(prefs.group_reminder_hour - currentHour) > 1) {
              results.push({ group: group.name, member: member.email, success: true, skipped: true, reason: "wrong_hour" });
              skippedCount++;
              continue;
            }
          }
        }
        
        const { data: profile } = await supabaseAdmin
          .from("profiles")
          .select("full_name")
          .eq("id", member.user_id)
          .single();
        
        try {
          await resend.emails.send({
            from: "SpendWise <noreply@resend.dev>",
            to: [member.email],
            subject: `Settlement Reminder: ${group.name}`,
            html: `
              <h1>Settlement Reminder</h1>
              <p>Hi ${profile?.full_name || member.name || "there"},</p>
              <p>You have an outstanding balance in <strong>${group.name}</strong>.</p>
              <p style="font-size: 24px; color: #ef4444;"><strong>You owe: $${Math.abs(member.balance).toFixed(2)}</strong></p>
              <p>Please settle up with your group members to keep things fair!</p>
              <p>Visit SpendWise to view details and record your settlement.</p>
            `,
          });
          results.push({ group: group.name, member: member.email, success: true });
          remindersSent++;
        } catch (emailError: unknown) {
          results.push({ group: group.name, member: member.email, success: false, error: (emailError as Error).message });
        }
      }
    }
    
    await logToAudit("cron_settlement_reminder", "system", {
      groups_checked: groups?.length || 0,
      reminders_sent: remindersSent,
      skipped: skippedCount,
      results,
      executed_at: new Date().toISOString(),
    });
    
    return { success: true, sent: remindersSent, skipped: skippedCount };
  } catch (error: unknown) {
    const err = error as Error;
    console.error("[CRON] Error sending settlement reminders:", err);
    await logToAudit("cron_settlement_reminder_error", "system", {
      error: err.message,
      executed_at: new Date().toISOString(),
    });
    throw error;
  }
}

// ============================================================
// EVENT-DRIVEN FUNCTIONS
// ============================================================

// Budget alert when expense pushes spending over threshold (respects user preferences)
async function handleBudgetAlert(event: InngestEvent) {
  console.log("[EVENT] Handling budget alert check...");
  
  const { userId, amount, expenseId } = event.data as { userId: string; amount: number; expenseId: string };
  
  try {
    // Check user preferences first
    const prefs = await getUserPreferences(userId);
    if (prefs && !prefs.budget_alert_enabled) {
      return { success: true, alerted: false, reason: "alerts_disabled" };
    }
    
    const alertThreshold = prefs?.budget_alert_threshold ?? 80;
    
    // Get user info
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("email, full_name")
      .eq("id", userId)
      .single();
    
    if (!profile?.email) return { success: false, reason: "No email" };
    
    // Get budget limit
    const { data: budget } = await supabaseAdmin
      .from("budget_limits")
      .select("monthly_limit")
      .eq("user_id", userId)
      .single();
    
    if (!budget?.monthly_limit) return { success: false, reason: "No budget set" };
    
    // Get this month's spending
    const monthStart = new Date();
    monthStart.setDate(1);
    
    const { data: expenses } = await supabaseAdmin
      .from("expenses")
      .select("amount")
      .eq("user_id", userId)
      .gte("date", monthStart.toISOString().split("T")[0]);
    
    const totalSpent = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
    const percentUsed = (totalSpent / budget.monthly_limit) * 100;
    
    // Only alert if over user's threshold
    if (percentUsed < alertThreshold) {
      return { success: true, alerted: false, percent: percentUsed, threshold: alertThreshold };
    }
    
    // Send alert email
    await resend.emails.send({
      from: "SpendWise <noreply@resend.dev>",
      to: [profile.email],
      subject: percentUsed >= 100 ? "⚠️ Budget Exceeded!" : "⚠️ Budget Alert: 80% Reached",
      html: `
        <h1>${percentUsed >= 100 ? "Budget Exceeded!" : "Budget Alert"}</h1>
        <p>Hi ${profile.full_name || "there"},</p>
        <p>Your latest expense of <strong>$${amount.toFixed(2)}</strong> has pushed your spending to <strong>${Math.round(percentUsed)}%</strong> of your monthly budget.</p>
        <ul>
          <li><strong>Monthly Budget:</strong> $${budget.monthly_limit.toFixed(2)}</li>
          <li><strong>Current Spending:</strong> $${totalSpent.toFixed(2)}</li>
          <li><strong>Remaining:</strong> $${Math.max(0, budget.monthly_limit - totalSpent).toFixed(2)}</li>
        </ul>
        <p>${percentUsed >= 100 ? "Consider reviewing your expenses and adjusting your budget." : "You might want to slow down on spending for the rest of the month."}</p>
      `,
    });
    
    await logToAudit("budget_alert_sent", "user", {
      user_id: userId,
      expense_id: expenseId,
      percent_used: Math.round(percentUsed),
      total_spent: totalSpent,
      monthly_limit: budget.monthly_limit,
    });
    
    return { success: true, alerted: true, percent: percentUsed };
  } catch (error) {
    console.error("[EVENT] Error handling budget alert:", error);
    throw error;
  }
}

// Welcome email for new signups
async function handleWelcomeEmail(event: InngestEvent) {
  console.log("[EVENT] Sending welcome email...");
  
  const { userId, email, fullName } = event.data as { userId: string; email: string; fullName?: string };
  
  try {
    await resend.emails.send({
      from: "SpendWise <noreply@resend.dev>",
      to: [email],
      subject: "Welcome to SpendWise! 🎉",
      html: `
        <h1>Welcome to SpendWise!</h1>
        <p>Hi ${fullName || "there"},</p>
        <p>Thank you for joining SpendWise! We're excited to help you take control of your finances.</p>
        <h2>Getting Started</h2>
        <ul>
          <li><strong>Add your first expense</strong> - Start tracking your spending right away</li>
          <li><strong>Set up bank accounts</strong> - Organize your finances by account</li>
          <li><strong>Create a budget</strong> - Set weekly and monthly spending limits</li>
          <li><strong>Set up recurring expenses</strong> - Automate tracking of regular bills</li>
          <li><strong>Create or join groups</strong> - Split expenses with friends and family</li>
        </ul>
        <p>If you have any questions, feel free to reach out!</p>
        <p>Happy tracking,<br>The SpendWise Team</p>
      `,
    });
    
    await logToAudit("welcome_email_sent", "user", {
      user_id: userId,
      email,
    });
    
    return { success: true };
  } catch (error) {
    console.error("[EVENT] Error sending welcome email:", error);
    throw error;
  }
}

// ============================================================
// MAIN HANDLER
// ============================================================

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  
  const url = new URL(req.url);
  const path = url.pathname.replace("/inngest", "");
  
  try {
    // GET /api/inngest - Sync endpoint for Inngest dashboard discovery
    if (req.method === "GET") {
      return new Response(
        JSON.stringify({
          framework: "supabase-edge",
          functions: [
            { id: "process-recurring-expenses", triggers: [{ cron: "0 6 * * *" }] },
            { id: "weekly-budget-summary", triggers: [{ cron: "0 9 * * MON" }] },
            { id: "monthly-spending-report", triggers: [{ cron: "0 9 1 * *" }] },
            { id: "group-settlement-reminder", triggers: [{ cron: "0 10 * * FRI" }] },
            { id: "budget-alert", triggers: [{ event: "expense/created" }] },
            { id: "welcome-email", triggers: [{ event: "user/created" }] },
          ],
          appId: "expense-tracker",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    // POST - Execute function or handle event
    if (req.method === "POST") {
      const body = await req.json();
      
      // Handle direct event sends from frontend
      if (body.event) {
        const event = body.event as InngestEvent;
        
        switch (event.name) {
          case "expense/created":
            const alertResult = await handleBudgetAlert(event);
            return new Response(JSON.stringify(alertResult), {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          
          case "user/created":
            const welcomeResult = await handleWelcomeEmail(event);
            return new Response(JSON.stringify(welcomeResult), {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          
          default:
            return new Response(JSON.stringify({ error: "Unknown event" }), {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }
      }
      
      // Handle cron triggers (when called from a scheduler)
      if (body.cron || body.function) {
        const functionId = body.function || body.cron;
        
        switch (functionId) {
          case "process-recurring-expenses":
            const recurringResult = await processRecurringExpenses();
            return new Response(JSON.stringify(recurringResult), {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          
          case "weekly-budget-summary":
            const weeklyResult = await sendWeeklyBudgetSummary();
            return new Response(JSON.stringify(weeklyResult), {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          
          case "monthly-spending-report":
            const monthlyResult = await sendMonthlySpendingReport();
            return new Response(JSON.stringify(monthlyResult), {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          
          case "group-settlement-reminder":
            const settlementResult = await sendGroupSettlementReminders();
            return new Response(JSON.stringify(settlementResult), {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          
          default:
            return new Response(JSON.stringify({ error: "Unknown function" }), {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }
      }
      
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Inngest handler error:", err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
