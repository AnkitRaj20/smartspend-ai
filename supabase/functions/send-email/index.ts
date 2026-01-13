import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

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

const parsePort = (value: string | undefined, fallback: number) => {
  const n = Number((value ?? "").trim());
  return Number.isFinite(n) ? n : fallback;
};

async function sendViaSmtp(options: {
  hostname: string;
  port: number;
  tls: boolean;
  username: string;
  password: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  const client = new SMTPClient({
    connection: {
      hostname: options.hostname,
      port: options.port,
      tls: options.tls,
      auth: {
        username: options.username,
        password: options.password,
      },
    },
  });

  try {
    await client.send({
      from: options.from,
      to: options.to,
      subject: options.subject,
      content: options.text,
      html: options.html,
    });
  } finally {
    // denomailer can throw on close if connection never fully established
    try {
      client.close();
    } catch {
      // ignore
    }
  }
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

    // User-scoped client (no persisted session in function runtime)
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    });

    // Get user from provided JWT (critical: don't rely on session)
    const { data: userData, error: userError } = await userClient.auth.getUser(jwt);
    if (userError || !userData?.user) {
      console.error("Auth error:", userError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const userId = userData.user.id;

    // Check admin via SECURITY DEFINER function (avoids RLS recursion)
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

    const smtpHost = (Deno.env.get("SMTP_HOST") ?? "").trim();
    const smtpPort = parsePort(Deno.env.get("SMTP_PORT"), 587);
    const smtpUser = (Deno.env.get("SMTP_USER") ?? "").trim();
    const smtpPass = Deno.env.get("SMTP_PASS") ?? "";
    const fromEmail = (Deno.env.get("SMTP_FROM_EMAIL") ?? "").trim();

    if (!smtpHost || !smtpUser || !smtpPass || !fromEmail) {
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const recipients = Array.isArray(to) ? to : [to];
    const results: Array<{ email: string; success: boolean; error?: string }> = [];

    for (const recipient of recipients) {
      const plainText = text || html.replace(/<[^>]*>/g, "");
      try {
        // Attempt 1: standard behavior (implicit TLS only on 465)
        await sendViaSmtp({
          hostname: smtpHost,
          port: smtpPort,
          tls: smtpPort === 465,
          username: smtpUser,
          password: smtpPass,
          from: fromEmail,
          to: recipient,
          subject,
          html,
          text: plainText,
        });
        results.push({ email: recipient, success: true });
      } catch (e1: any) {
        // Attempt 2: fallback to implicit TLS (some providers expect TLS even on non-465 ports)
        try {
          await sendViaSmtp({
            hostname: smtpHost,
            port: smtpPort,
            tls: true,
            username: smtpUser,
            password: smtpPass,
            from: fromEmail,
            to: recipient,
            subject,
            html,
            text: plainText,
          });
          results.push({ email: recipient, success: true });
        } catch (e2: any) {
          console.error(`Failed to send to ${recipient}:`, e2);
          results.push({
            email: recipient,
            success: false,
            error: e2?.message ?? e1?.message ?? "Unknown error",
          });
        }
      }
    }

    // Log the action (best-effort)
    if (serviceRoleKey) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      });

      await adminClient.from("audit_logs").insert({
        user_id: userId,
        action: "send_email",
        entity_type: "email",
        details: { recipients: recipients.length, subject },
      });
    }

    return new Response(JSON.stringify({ success: true, results }), {
      status: 200,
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
