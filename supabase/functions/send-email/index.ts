import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const jwt = authHeader.slice("Bearer ".length);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Missing SUPABASE_URL or SUPABASE_ANON_KEY");
      return new Response(JSON.stringify({ error: "Server misconfigured" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // User-scoped client
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    });

    // Get user from provided JWT
    const { data: userData, error: userError } = await userClient.auth.getUser(jwt);
    if (userError || !userData?.user) {
      console.error("Auth error:", userError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const userId = userData.user.id;

    // Check admin via SECURITY DEFINER function
    const { data: isAdmin, error: isAdminError } = await userClient.rpc("is_admin", {
      _user_id: userId,
    });

    if (isAdminError) {
      console.error("is_admin RPC error:", isAdminError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { to, subject, html, text }: EmailRequest = await req.json();

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response(JSON.stringify({ error: "Email service not configured (missing RESEND_API_KEY)" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const resend = new Resend(resendApiKey);
    const from = Deno.env.get("RESEND_FROM") ?? "Lovable <onboarding@resend.dev>";
    const recipients = Array.isArray(to) ? to : [to];
    const results: Array<{
      email: string;
      success: boolean;
      message_id?: string;
      error?: string;
      timestamp: string;
    }> = [];

    for (const recipient of recipients) {
      const timestamp = new Date().toISOString();
      try {
        const emailResponse = await resend.emails.send({
          from,
          to: [recipient],
          subject,
          html,
          text: text || html.replace(/<[^>]*>/g, ""),
        });

        // Resend returns { data, error }. It may NOT throw on error.
        const anyResponse = emailResponse as any;
        if (anyResponse?.error) {
          throw new Error(anyResponse.error.message ?? "Email provider error");
        }

        const messageId = anyResponse?.data?.id ?? null;
        console.log("Email sent successfully to", recipient, emailResponse);
        results.push({
          email: recipient,
          success: true,
          message_id: messageId,
          timestamp,
        });
      } catch (e: any) {
        console.error(`Failed to send to ${recipient}:`, e);
        results.push({
          email: recipient,
          success: false,
          error: e?.message ?? "Unknown error",
          timestamp,
        });
      }
    }

    const hasFailures = results.some((r) => !r.success);
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.filter((r) => !r.success).length;

    // Log the action with detailed results (best-effort)
    if (serviceRoleKey) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      });

      await adminClient.from("audit_logs").insert({
        user_id: userId,
        action: "send_email",
        entity_type: "email",
        details: {
          subject,
          from,
          recipients_count: recipients.length,
          success_count: successCount,
          failure_count: failureCount,
          overall_success: !hasFailures,
          sent_at: new Date().toISOString(),
          results,
        },
      });
    }

    return new Response(JSON.stringify({ success: !hasFailures, results }), {
      status: hasFailures ? 400 : 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-email function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
