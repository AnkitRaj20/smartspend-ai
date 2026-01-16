import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PushRequest {
  action: "register" | "unregister" | "register-web-push" | "send";
  userId?: string;
  token?: string;
  subscription?: {
    endpoint?: string;
    keys?: Record<string, string>;
  };
  platform?: string;
  notification?: {
    title: string;
    body: string;
    icon?: string;
    data?: Record<string, unknown>;
  };
  targetUserIds?: string[];
}

// Send FCM message using HTTP v1 API
const sendFCMMessage = async (token: string, notification: { title: string; body: string; icon?: string; data?: Record<string, unknown> }) => {
  const projectId = Deno.env.get("FIREBASE_PROJECT_ID");
  const privateKey = Deno.env.get("FIREBASE_PRIVATE_KEY")?.replace(/\\n/g, "\n");
  const clientEmail = Deno.env.get("FIREBASE_CLIENT_EMAIL");

  if (!projectId || !privateKey || !clientEmail) {
    throw new Error("Firebase configuration missing");
  }

  // Get access token using service account
  const accessToken = await getFirebaseAccessToken(clientEmail, privateKey);

  const response = await fetch(
    `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          token,
          notification: {
            title: notification.title,
            body: notification.body,
          },
          data: notification.data ? 
            Object.fromEntries(
              Object.entries(notification.data).map(([k, v]) => [k, String(v)])
            ) : undefined,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`FCM send failed: ${error}`);
  }

  return response.json();
};

// Generate Firebase access token using JWT
const getFirebaseAccessToken = async (clientEmail: string, privateKey: string): Promise<string> => {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 3600; // 1 hour

  const header = {
    alg: "RS256",
    typ: "JWT",
  };

  const payload = {
    iss: clientEmail,
    sub: clientEmail,
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
  };

  // Create JWT
  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const signatureInput = `${encodedHeader}.${encodedPayload}`;

  // Sign with private key
  const encoder = new TextEncoder();
  const keyData = privateKey
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s/g, "");
  
  const binaryKey = Uint8Array.from(atob(keyData), c => c.charCodeAt(0));
  
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    encoder.encode(signatureInput)
  );

  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

  const jwt = `${signatureInput}.${encodedSignature}`;

  // Exchange JWT for access token
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });

  if (!tokenResponse.ok) {
    throw new Error("Failed to get Firebase access token");
  }

  const tokenData = await tokenResponse.json();
  return tokenData.access_token;
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action, userId, token, subscription, platform, notification, targetUserIds }: PushRequest = await req.json();

    switch (action) {
      case "register": {
        if (!userId || !token) {
          throw new Error("userId and token are required");
        }

        // Store FCM token in database
        const { error } = await supabase
          .from("push_tokens")
          .upsert({
            user_id: userId,
            token,
            platform: platform || "web",
            updated_at: new Date().toISOString(),
          }, {
            onConflict: "user_id,token",
          });

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, message: "Token registered" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "unregister": {
        if (!userId || !token) {
          throw new Error("userId and token are required");
        }

        const { error } = await supabase
          .from("push_tokens")
          .delete()
          .eq("user_id", userId)
          .eq("token", token);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, message: "Token unregistered" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "register-web-push": {
        if (!userId || !subscription) {
          throw new Error("userId and subscription are required");
        }

        // Store web push subscription
        const { error } = await supabase
          .from("push_subscriptions")
          .upsert({
            user_id: userId,
            endpoint: subscription.endpoint,
            subscription_json: subscription,
            platform: "web",
            updated_at: new Date().toISOString(),
          }, {
            onConflict: "user_id,endpoint",
          });

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, message: "Web push subscription registered" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "send": {
        if (!notification || !targetUserIds?.length) {
          throw new Error("notification and targetUserIds are required");
        }

        // Get tokens for target users
        const { data: tokens, error: tokenError } = await supabase
          .from("push_tokens")
          .select("token")
          .in("user_id", targetUserIds);

        if (tokenError) throw tokenError;

        if (!tokens?.length) {
          return new Response(
            JSON.stringify({ success: true, message: "No tokens found", sent: 0 }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Send to all tokens
        const results = await Promise.allSettled(
          tokens.map(({ token }) => sendFCMMessage(token, notification))
        );

        const sent = results.filter(r => r.status === "fulfilled").length;
        const failed = results.filter(r => r.status === "rejected").length;

        // Log audit
        await supabase.from("audit_logs").insert({
          action: "push_notification_sent",
          entity_type: "notification",
          details: { 
            sent, 
            failed, 
            targetUserIds,
            title: notification.title,
          },
        });

        return new Response(
          JSON.stringify({ success: true, sent, failed }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Push notification error:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
