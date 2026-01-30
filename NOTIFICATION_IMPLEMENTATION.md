# Notification System - Complete Implementation

## Overview
A complete notification system with email and in-app notifications that doesn't overwhelm users.

## Notification Types

### 1. Budget Alerts
**Trigger**: When user spending reaches 80% or 100% of budget
**Channels**: Email + In-app
**Location**: `backend/services/budgetAlertService.js`
**Throttling**: Only sent once per threshold per month

### 2. Group Updates
**Triggers**:
- Member added to group
- New expense added to group
- Settlement created in group

**Channels**: In-app (Email optional via preferences)
**Location**: `backend/controllers/groupsController.js`
**Recipients**: All group members (except action creator)

### 3. Payment Receipts
**Trigger**: Successful subscription payment
**Channels**: Email
**Location**: `backend/services/emailService.js`
**Throttling**: One per payment

### 4. Weekly/Monthly Summaries
**Trigger**: Scheduled cron jobs
**Channels**: Email
**Location**: `backend/services/cronJobs.js` (to be implemented)
**User Control**: Can be disabled in settings

## User Controls

### Notification Preferences (Settings Page)
Users can toggle:
- Budget alerts
- Weekly summary emails
- Monthly recap emails
- Group update notifications
- Payment receipts
- Marketing emails

**Location**: `/settings` → Notifications tab

### In-App Notification Actions
- Mark as read (single)
- Mark all as read (bulk)
- Auto-dismiss after 7 days (optional)

## Anti-Overwhelm Features

1. **Smart Throttling**
   - Budget alerts: Once per threshold
   - Group notifications: Batched if multiple actions
   - Email summaries: Max once per week/month

2. **User Preferences**
   - Granular control over notification types
   - Email verification required for email notifications
   - Easy opt-out for marketing

3. **Visual Hierarchy**
   - Unread badge on notification bell
   - Color-coded by type (red=budget, blue=group, green=payment)
   - Timestamp with relative time

4. **Polling Interval**
   - 60 seconds (not real-time to avoid spam)
   - Only fetches when user is active

## Database Schema

### notifications table
```sql
- id: UUID
- user_id: UUID (FK to users)
- type: VARCHAR (budget_alert, group_update, payment, system)
- title: VARCHAR
- message: TEXT
- data: JSONB (additional metadata)
- read: BOOLEAN
- created_at: TIMESTAMP
```

### notification_preferences table
```sql
- user_id: UUID (FK to users)
- email_verified: BOOLEAN
- budget_alerts: BOOLEAN
- weekly_summary: BOOLEAN
- monthly_recap: BOOLEAN
- group_updates: BOOLEAN
- marketing_emails: BOOLEAN
- payment_receipts: BOOLEAN
```

## API Endpoints

```
GET    /api/notifications              - Get user notifications (paginated)
GET    /api/notifications/preferences  - Get user preferences
PUT    /api/notifications/preferences  - Update preferences
PUT    /api/notifications/:id/read     - Mark notification as read
PUT    /api/notifications/read-all     - Mark all as read
DELETE /api/notifications/:id          - Delete notification
```

## Frontend Components

### NotificationBell
- Location: All page headers (desktop) + mobile menu
- Shows unread count badge
- Dropdown with scrollable list
- Auto-refreshes every 60 seconds

### useNotifications Hook
- Centralized state management
- Handles API calls
- Provides loading states
- Reusable across components

## Future Enhancements

1. **Push Notifications** (PWA)
2. **Notification Grouping** (e.g., "3 new group expenses")
3. **Digest Mode** (daily summary instead of real-time)
4. **Notification History Page** (view all past notifications)
5. **WebSocket Support** (real-time updates)
6. **Smart Scheduling** (send emails at user's preferred time)

## Testing Checklist

- [ ] Budget alert at 80% triggers notification
- [ ] Budget alert at 100% triggers notification
- [ ] Adding member to group creates notification
- [ ] Creating group expense notifies members
- [ ] Settlement notifies involved parties
- [ ] Notification preferences save correctly
- [ ] Email verification blocks email notifications
- [ ] Unread count updates correctly
- [ ] Mark as read works
- [ ] Mark all as read works
- [ ] Notification bell appears on all pages
- [ ] Mobile view shows notifications
- [ ] Polling works (60s interval)

## Maintenance

### Cleanup Old Notifications
Run monthly to delete notifications older than 30 days:
```sql
DELETE FROM notifications 
WHERE created_at < NOW() - INTERVAL '30 days';
```

### Monitor Notification Volume
Check for users receiving too many notifications:
```sql
SELECT user_id, COUNT(*) as notification_count
FROM notifications
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY user_id
HAVING COUNT(*) > 50
ORDER BY notification_count DESC;
```
