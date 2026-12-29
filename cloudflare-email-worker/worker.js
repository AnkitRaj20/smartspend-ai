import PostalMime from "postal-mime";

export default {
  /**
   * Cloudflare Email Routing handler.
   * Receives emails sent to expenses+<token>@inbound.ankitcodes.tech
   * and forwards parsed fields to Finoryx's /api/webhooks/email-expense.
   */
  async email(message, env, ctx) {
    try {
      const rawBuffer = await new Response(message.raw).arrayBuffer();
      const parsed = await PostalMime.parse(rawBuffer);

      const payload = {
        messageId: parsed.messageId || message.headers.get("message-id") || null,
        from: message.from || parsed.from?.address || "",
        to: message.to,
        subject: parsed.subject || message.headers.get("subject") || "",
        text: parsed.text || "",
        html: parsed.html || "",
        receivedAt: parsed.date || new Date().toISOString(),
      };

      const res = await fetch(env.WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": env.EMAIL_WEBHOOK_SECRET,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.text();
        console.error(`Finoryx webhook failed (${res.status}): ${body}`);
      }
    } catch (err) {
      console.error("Cloudflare Email Worker error:", err);
    }
  },
};

