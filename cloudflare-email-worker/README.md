# Finoryx Cloudflare Email Worker (`inbound.ankitcodes.tech`)

Free, zero-Google-audit inbound email forwarding for **all** Finoryx SaaS users.

## Setup (Once)

1. **Deploy the Worker:**
   ```bash
   cd cloudflare-email-worker
   npm install
   # Update WEBHOOK_URL in wrangler.toml to your live backend URL
   npx wrangler login
   npx wrangler secret put EMAIL_WEBHOOK_SECRET   # same value as backend/.env
   npm run deploy
   ```

2. **Enable Email Routing on `inbound.ankitcodes.tech`:**
   - Open your **Cloudflare Dashboard** → select **`ankitcodes.tech`** → **Email** → **Email Routing**.
   - Click **Settings** → **Add subdomain** → enter `inbound.ankitcodes.tech` and let Cloudflare add the MX/TXT DNS records automatically.
   - Under **Routing rules** → **Catch-all address** for `inbound.ankitcodes.tech`:
     - Action: **Send to a Worker**
     - Destination: **`finoryx-email-worker`**
     - Enable the catch-all rule.

3. **Set Backend Env:**
   In `backend/.env`:
   ```env
   EMAIL_WEBHOOK_SECRET=<same secret>
   EMAIL_INBOUND_DOMAIN=inbound.ankitcodes.tech
   ```

Now every user who signs up automatically gets `expenses+<token>@inbound.ankitcodes.tech` in **Settings → Email Sync**!

