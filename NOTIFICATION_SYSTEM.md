# Notification System Implementation

## Overview
A modular, non-overwhelming notification system with both email and in-app notifications.

## Features

### 1. **In-App Notifications**
- Real-time notification bell with badge counter
- Dropdown panel showing recent notifications
- Auto-refresh every 60 seconds
- Mark as read/unread functionality
- Visual indicators for unread notifications

### 2. **Email Notifications**
- Budget alerts (80% and 100% thresholds)
- Weekly summaries
- Monthly recaps
- Group updates
- Payment receipts

### 3. **User Control**
- Granular notification preferences in Settings
- Email verification requirement for email notifications
- Toggle individual notification types
- No spam - smart throttling built-in

## Architecture

### Backend Components

#### Database
- `notifications` table for in-app notifications
- `notification_preferences` table for user settings
- Indexed for performance

#### Services
- `notificationService.js` - Create and manage notifications
- `budgetAlertService.js` - Budget threshold monitoring
- `emailService.js` - Email delivery via Resend

#### API Endpoints
```
GET    /api/notifications              - Get user notifications
GET    /api/notifications/preferences  - Get preferences
PUT    /api/notifications/preferences  - Update preferences
PUT    /api/notifications/:id/read     - Mark as read
PUT    /api/notifications/read-all     - Mark all as read
DELETE /api/notifications/:id          - Delete notification
```

### Frontend Components

#### Components
- `NotificationBell.tsx` - Bell icon with dropdown
- `useNotifications.ts` - Custom hook for state management

#### Integration
- Added to `AppSidebar` header (mobile & desktop)
- Polls every 60 seconds for updates
- Toast notifications for important events

## Anti-Overwhelm Features

1. **Smart Throttling**: Budget alerts only sent once per threshold
2. **Batching**: Notifications grouped by type
3. **Limits**: Only show 20 most recent in dropdown
4. **User Control**: All notifications can be disabled
5. **Email Verification**: Prevents spam to unverified emails
6. **Read Status**: Clear visual distinction

## Setup

### 1. Run Migration
```bash
cd backend
node scripts/migrate.js
```

### 2. Environment Variables
Already configured in existing `.env` files.

### 3. Test
- Add an expense that exceeds 80% of budget
- Check notification bell for in-app notification
- Check email for alert (if verified)

## Usage Examples

### Create Custom Notification
```javascript
const { createNotification } = require('./services/notificationService');

await createNotification(userId, {
  type: 'system',
  title: 'Welcome!',
  message: 'Your account is ready',
  data: { action: 'onboarding' }
});
```

### Create Budget Alert
```javascript
const { createBudgetAlertNotification } = require('./services/notificationService');

await createBudgetAlertNotification(userId, 85, 850, 1000);
```

## Future Enhancements
- Push notifications (PWA)
- Notification preferences per type
- Digest mode (daily summary)
- Notification history page
- WebSocket for real-time updates
