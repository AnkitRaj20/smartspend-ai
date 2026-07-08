# SmartSpend AI (SpendWise)

SmartSpend AI is an AI-assisted personal finance and group expense management app built with React + Supabase.
It helps users track expenses, manage budgets, split costs in groups, automate recurring entries, and receive workflow-driven alerts/reports.

## What this project does

- Personal expense tracking with categories and linked bank accounts
- Budget management (weekly/monthly limits + usage insights)
- Recurring expenses/income with automated processing
- Group expense splitting with balances, settlements, and invite codes
- Offline-first expense capture with deferred sync + retry handling
- Voice-to-expense input (natural language parsing)
- Admin dashboard for user roles, audit logs, email actions, and workflow monitoring
- Notification system (in-app + web push + workflow notifications)

## Core modules

### Frontend app (Vite + React + TypeScript)
Main SPA routes:

- `/` landing page
- `/login`, `/signup` authentication
- `/dashboard` summary, analytics, quick add
- `/transactions` advanced filtering/sorting for all transactions
- `/groups`, `/groups/:groupId` group management and settlement
- `/settings` profile, display, notification, workflow preferences
- `/admin` role-based admin panel

### Backend (Supabase)

- Auth: Email/password authentication
- Database: Postgres with RLS-enabled app tables
- RPC functions for group calculations and invite/join operations
- Edge Functions for workflows, email, parsing, and push notifications

### Workflow/automation layer

The `inngest` edge function handles:

- Scheduled jobs (cron-like):
  - recurring expense processing
  - weekly summaries
  - monthly reports
  - group settlement reminders
- Event-driven jobs:
  - budget alert on new expense
  - welcome email on user creation

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, React Router
- **UI:** Tailwind CSS, shadcn/ui, Radix UI, Lucide icons
- **State/Data:** TanStack Query
- **Backend:** Supabase (Auth, Postgres, RPC, Edge Functions)
- **Email:** Resend
- **Push notifications:** Web Push + Firebase Cloud Messaging integration path

## Repository structure

```text
/home/runner/work/smartspend-ai/smartspend-ai
├── src/
│   ├── components/         # UI, feature components, admin/group modules
│   ├── contexts/           # Auth and offline sync providers
│   ├── hooks/              # Data and feature hooks (expenses, groups, admin, etc.)
│   ├── lib/                # Notification and workflow client utilities
│   ├── pages/              # Route pages
│   └── integrations/       # Supabase client + generated DB types
├── supabase/
│   ├── migrations/         # SQL schema and policy evolution
│   └── functions/          # Edge Functions (inngest, send-email, parse-expense, push-notifications)
├── public/                 # Static assets + push service worker
└── README.md
```

## Local development setup

### Prerequisites

- Node.js 18+
- npm
- Supabase project configured (for full functionality)

### Install and run

```bash
npm ci
npm run dev
```

### Build and lint

```bash
npm run build
npm run lint
```

## Environment variables

### Frontend (`.env`)

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

### Edge Functions (Supabase secrets)

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM` (optional fallback exists)
- `LOVABLE_API_KEY` (used by `parse-expense`)
- `FIREBASE_PROJECT_ID`
- `FIREBASE_PRIVATE_KEY`
- `FIREBASE_CLIENT_EMAIL`

## Database model (high-level)

Main tables used by the app:

- `profiles`, `user_roles`, `audit_logs`
- `expenses`, `categories`, `bank_accounts`, `budget_limits`, `recurring_expenses`
- `groups`, `group_members`, `group_expenses`, `group_expense_splits`, `group_settlements`
- `workflow_preferences`, `push_tokens`, `push_subscriptions`

Important RPC functions:

- `process_recurring_expenses`
- `get_group_balances`
- `get_group_by_invite_code`
- `check_group_membership`
- `check_group_membership_by_email`
- `is_admin`, `has_role`

## Security and access model

- Authentication via Supabase Auth
- Role model: `user`, `admin`, `super_admin`
- Admin-only actions enforced in UI + edge-layer checks
- Audit logging for sensitive actions (role updates, email sends, workflow outcomes)

## Notes for publishing this repository publicly

Before making this repository public:

1. Ensure `.env` is not committed with real keys/secrets.
2. Verify Supabase and provider secrets are configured only in secure secret stores.
3. Review audit/security settings and RLS policies in Supabase.
4. Optionally add screenshots or demo GIFs for better public presentation.

---

If you’re adding this to `github.com/AnkitRaj20`, this README is structured to serve as the primary public-facing project documentation.
