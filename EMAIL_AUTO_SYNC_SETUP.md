# Automated Email-to-Transaction Setup Guide (Finoryx)

This guide explains how Finoryx automatically creates transactions from bank, UPI, card, and receipt emails for **every SaaS user** using **Cloudflare Email Routing + Cloudflare Email Workers** (free, zero Google OAuth / CASA audit required).

---

## Architecture Overview

```text
User's Gmail / Email Filter
  └─ forwards to expenses+<user_token>@inbound.<your-domain>
       │
       ▼
Cloudflare Email Routing (Catch-all on inbound.<your-domain>)
       │
       ▼
Cloudflare Email Worker (cloudflare-email-worker/worker.js)
  └─ parses raw MIME email via postal-mime
  └─ POSTs JSON + x-webhook-secret to Finoryx Backend
       │
       ▼
Finoryx Backend: POST /api/webhooks/email-expense
  ├─ Verifies x-webhook-secret
  ├─ Resolves user from expenses+<token>@...
  ├─ Filters noise, self-transfers, SIPs/investments, refunds
  ├─ Parses bank/UPI alerts (regex + Gemini AI fallback)
  ├─ Deduplicates via external_reference_id (UPI ref / Message-ID)
  ├─ Inserts into expenses (DB trigger updates bank_accounts.current_balance)
  └─ Logs result in email_import_logs (visible in Settings → Email Sync)
```

---

## 1. Backend Environment & Database Migration

1. Generate a strong webhook secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
2. Add these variables to `backend/.env` (and your production hosting environment):
   ```env
   EMAIL_WEBHOOK_SECRET=<your-generated-64-char-hex-secret>
   EMAIL_INBOUND_DOMAIN=inbound.ankitcodes.tech   # change to inbound.finoryx.com later
   ```
3. Run database migrations from `backend/`:
   ```bash
   cd backend
   npm run migrate
   ```
   This applies `backend/migrations/027_add_email_import_fields.sql`, adding:
   - `expenses.merchant`, `expenses.source`, `expenses.external_reference_id` (+ unique index)
   - `user_email_import_settings` (per-user `inbound_token`, self-transfer rules)
   - `email_import_logs`

---

## 2. Connect Your Domain to Cloudflare DNS

1. Log into [dash.cloudflare.com](https://dash.cloudflare.com) → **Add a site** → enter your domain (e.g. `ankitcodes.tech` or `finoryx.com`) → select the **Free** plan.
2. **Verify scanned DNS records (Important for Vercel & Resend):**
   - If your frontend/site is hosted on **Vercel**, set your apex `A` record (`76.76.21.21`) and `www` `CNAME` (`*.vercel-dns-*.com`) to **DNS only** (gray cloud, **not** Proxied) so Vercel SSL and routing work without redirect loops.
   - Keep any **Resend** records (`send.*` MX/TXT, SPF TXT, `_dmarc` TXT, `resend._domainkey` TXT) as **DNS only**.
3. **Update Nameservers at your Registrar:**
   - Ensure **DNSSEC** is **Off** at your registrar.
   - Replace the registrar's default nameservers with the 2 nameservers Cloudflare assigns (e.g. `carioca.ns.cloudflare.com`, `vasilii.ns.cloudflare.com`).
   - Wait 10–30 minutes for propagation until Cloudflare shows the domain status as **Active**.

---

## 2.5 After Domain Verification Completes (Post-Activation Checklist)

Once Cloudflare marks your domain as **Active**:

1. **Deploy the Cloudflare Email Worker** (see Section 3 below).
2. **Enable Email Routing on `inbound.<your-domain>`** (see Section 4 below) and point its catch-all rule to `finoryx-email-worker`.
3. **Verify Backend Env & Migration:**
   - Confirm `EMAIL_WEBHOOK_SECRET` (matching the Wrangler secret) and `EMAIL_INBOUND_DOMAIN=inbound.<your-domain>` are set in `backend/.env` and your backend hosting dashboard.
   - Confirm `npm run migrate` has been run in `backend/` and deploy/restart your backend & frontend.
4. **End-to-End Test:**
   - Log into Finoryx → **Settings → Email Sync**.
   - Copy your `expenses+<token>@inbound.<your-domain>` address.
   - Send a test email from any mail client with subject `Bank Alert` and body `Your A/c XX1234 is debited by INR 250.00 on 29-12-2026 towards Swiggy. UPI Ref: 123456789012.`
   - Click **Refresh** under **Recent Email Imports** in **Settings → Email Sync** — you should see `created` and the ₹250.00 transaction in your dashboard.

---

## 3. Deploy the Cloudflare Email Worker

1. Update `cloudflare-email-worker/wrangler.toml`:
   ```toml
   name = "finoryx-email-worker"
   main = "worker.js"
   compatibility_date = "2025-01-01"

   [vars]
   WEBHOOK_URL = "https://your-live-finoryx-backend.com/api/webhooks/email-expense"
   ```
2. Install dependencies, set the secret, and deploy:
   ```bash
   cd cloudflare-email-worker
   npm install
   npx wrangler login
   npx wrangler secret put EMAIL_WEBHOOK_SECRET   # paste the exact secret from backend/.env
   npm run deploy
   ```

---

## 4. Enable Email Routing on the Subdomain

Once your domain is **Active** in Cloudflare:
1. Open your domain in Cloudflare → **Email** → **Email Routing** → **Settings**.
2. Click **Add subdomain** and enter `inbound.ankitcodes.tech` (or `inbound.finoryx.com`).
   - Cloudflare automatically adds the required `MX` and `TXT` records for the subdomain without affecting your root domain.
3. Go to **Email Routing** → **Routing rules** → **Catch-all address** for `inbound.<your-domain>`:
   - Set **Action** to **Send to a Worker**.
   - Set **Destination** to **`finoryx-email-worker`**.
   - Toggle the catch-all rule to **Enabled**.

---

## 5. Switching Later from `ankitcodes.tech` → `finoryx.com`

When you purchase/move to `finoryx.com`, you only need to update **4 things**:

1. **Cloudflare:** Add `finoryx.com` to Cloudflare (repeat Steps 2 & 4 for `inbound.finoryx.com`, routing its catch-all to the same `finoryx-email-worker`).
2. **Backend env (`backend/.env` & hosting):**
   ```env
   EMAIL_INBOUND_DOMAIN=inbound.finoryx.com
   ```
3. **Default fallback in code (optional):** Update the fallback string in `backend/controllers/emailWebhookController.js` (`INBOUND_DOMAIN`) if desired.
4. **Redeploy backend:** All users' **Settings → Email Sync** forwarding addresses will automatically switch to `expenses+<token>@inbound.finoryx.com` (tokens remain unchanged).

---

## 6. How End-Users Set It Up (Per User, ~1 Minute)

1. User opens Finoryx → **Settings → Email Sync**.
2. Copies their unique forwarding address (e.g. `expenses+<token>@inbound.finoryx.com`).
3. In Gmail → **Settings → Forwarding and POP/IMAP → Add a forwarding address**, adds that address (or creates a Gmail filter for bank/UPI alerts to forward to it).
   - *Note:* Gmail sends a confirmation email when adding a forwarding address—you can check `email_import_logs` or temporarily log/forward the confirmation code if needed, or users can use the Google Apps Script option in `backend/scripts/google_apps_script_email_sync.js`.
4. Optionally adds their own UPI IDs (`own_vpas`) and account last-4 digits (`own_account_last4`) in **Settings → Email Sync** so self-transfers are automatically skipped.

