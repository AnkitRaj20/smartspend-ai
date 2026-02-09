# Admin Dashboard

Complete admin dashboard implementation for SmartSpend AI SaaS platform.

## Features

### Dashboard Stats
- Total users with new user count (last 30 days)
- Total expenses and amount tracked
- Active groups count
- Monthly revenue from subscriptions (Pro, Premium, Family)

### User Management
- View all users with pagination
- Search users by email or name
- Filter users by plan (Free, Pro, Premium, Family)
- Update user subscription plans
- Toggle admin privileges
- Delete users
- View user expense count

### Activity Logs
- Track all admin actions
- View admin email, action type, target user
- Timestamp for each action
- Logged actions: UPDATE_USER_PLAN, TOGGLE_ADMIN, DELETE_USER

### System Health
- Database size monitoring
- Table statistics (users, expenses, groups, active tokens)
- Server uptime
- Memory usage

## Setup

### 1. Run Migration
```bash
cd backend
node scripts/migrate.js
```

### 2. Make a User Admin
```bash
cd backend
node scripts/make-admin.js user@example.com
```

## API Endpoints

All endpoints require authentication and admin privileges.

### GET /api/admin/stats
Get dashboard statistics

### GET /api/admin/users
Get users list with pagination
Query params: `page`, `limit`, `search`, `plan`

### PATCH /api/admin/users/:userId/status
Update user status
Body: `{ "status": "active" | "inactive" | "blocked" }`

### PATCH /api/admin/users/:userId/plan
Update user subscription plan
Body: `{ "plan": "pro" | "premium" | "family" | "free" }`

### PATCH /api/admin/users/:userId/admin
Toggle user admin status

### DELETE /api/admin/users/:userId
Delete a user (cannot delete self)

### GET /api/admin/logs
Get activity logs with pagination
Query params: `page`, `limit`

### GET /api/admin/health
Get system health metrics

## Frontend Access

Admin users will see an "Admin" link in the sidebar (with shield icon).

Navigate to `/admin` to access the dashboard.

## Security

- All routes protected by `authenticate` and `requireAdmin` middleware
- Admin actions are logged with IP address
- Users cannot delete their own account
- Token theft detection on revoked tokens

## Database Schema

### users table
- Added `is_admin` boolean column (default: false)

### admin_activity_logs table
- `id` (UUID, primary key)
- `admin_id` (references users)
- `action` (text)
- `target_user_id` (references users)
- `details` (JSONB)
- `ip_address` (text)
- `created_at` (timestamp)
