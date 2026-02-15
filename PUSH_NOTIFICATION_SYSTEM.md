# Push Notification System - Complete Implementation

## Overview
Complete push notification system using Web Push API with VAPID authentication for real-time user notifications.

## Architecture

### Frontend Components
- **Service Worker** (`/public/sw.js`): Handles push events and displays notifications
- **Push Hook** (`/src/hooks/usePushNotifications.ts`): React hook for subscription management
- **Environment Config** (`.env`): VAPID public key configuration

### Backend Components
- **Notification Controller** (`/backend/controllers/notificationController.js`): Push subscription and sending logic
- **Notification Service** (`/backend/services/notificationService.js`): Notification creation with push integration
- **Database** (`push_subscriptions` table): Stores user push subscriptions

## Setup

### 1. Environment Variables

**Frontend** (`.env`):
```env
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
```

**Backend** (`backend/.env`):
```env
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_MAILTO=mailto:your-email@example.com
```

### 2. Generate VAPID Keys (if needed)
```bash
npx web-push generate-vapid-keys
```

## Features

### Automatic Push Notifications

Push notifications are automatically sent for:

1. **Expense Creation**
   - Triggered when user creates an expense
   - Shows amount and description
   - Links to dashboard

2. **Budget Alerts**
   - 80% budget threshold reached
   - 100% budget exceeded
   - Shows percentage and amounts

3. **Group Updates**
   - Member added to group
   - New group expense created
   - Settlement recorded
   - Notifies all group members except action creator

### Subscription Management

**Subscribe to Push Notifications:**
```typescript
import { usePushNotifications } from '@/hooks/usePushNotifications';

const { subscribeUser, isSubscribed, permission } = usePushNotifications();

// Request permission and subscribe
const success = await subscribeUser();
```

**Unsubscribe:**
```typescript
const { unsubscribeUser } = usePushNotifications();

await unsubscribeUser();
```

**Check Status:**
```typescript
const { isSubscribed, permission } = usePushNotifications();

console.log('Subscribed:', isSubscribed);
console.log('Permission:', permission); // 'granted', 'denied', or 'default'
```

## API Endpoints

### Subscribe to Push Notifications
```
POST /api/notifications/subscribe
Authorization: Bearer <token>

Body:
{
  "endpoint": "https://fcm.googleapis.com/fcm/send/...",
  "keys": {
    "p256dh": "...",
    "auth": "..."
  }
}

Response:
{
  "success": true,
  "message": "Subscribed to push notifications"
}
```

## Database Schema

### push_subscriptions Table
```sql
CREATE TABLE push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  endpoint TEXT NOT NULL,
  keys JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, endpoint)
);
```

## Service Worker Events

### Push Event
Receives and displays push notifications:
```javascript
self.addEventListener('push', function(event) {
  const data = event.data.json();
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: data.icon || '/favicon.png',
    badge: '/favicon.png',
    data: data.data,
    url: data.url
  });
});
```

### Notification Click
Opens app when notification is clicked:
```javascript
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  clients.openWindow(event.notification.data.url);
});
```

### Subscription Change
Handles subscription updates:
```javascript
self.addEventListener('pushsubscriptionchange', function(event) {
  // Re-subscribe with new subscription
});
```

## Backend Integration

### Sending Push Notifications

**From any controller:**
```javascript
const { sendPushNotification } = require('../controllers/notificationController');

await sendPushNotification(userId, {
  title: 'Notification Title',
  body: 'Notification message',
  url: '/target-page',
  icon: '/custom-icon.png',
  data: { customData: 'value' }
});
```

**From notification service:**
```javascript
const { createNotification } = require('../services/notificationService');

// Automatically sends push notification
await createNotification(userId, {
  type: 'custom',
  title: 'Title',
  message: 'Message',
  data: { key: 'value' }
});
```

## Error Handling

### Invalid Subscriptions
- Automatically removes expired subscriptions (410/404 errors)
- Gracefully handles failed push attempts
- Logs errors without breaking the flow

### Permission Denied
- Hook returns `false` on subscription failure
- Updates permission state
- Provides user feedback

### Missing Configuration
- Validates VAPID key presence
- Checks browser support
- Logs configuration errors

## Testing

### Manual Testing

1. **Subscribe to notifications:**
   - Open app in browser
   - Call `subscribeUser()` from settings or notification component
   - Grant permission when prompted

2. **Test notification:**
   ```bash
   node backend/scripts/test-push-notifications.js <user_id>
   ```

3. **Trigger real notifications:**
   - Create an expense
   - Add member to group
   - Exceed budget threshold

### Check Subscriptions
```sql
SELECT user_id, endpoint, created_at 
FROM push_subscriptions 
WHERE user_id = '<user_id>';
```

## Browser Support

- ✅ Chrome/Edge (Desktop & Mobile)
- ✅ Firefox (Desktop & Mobile)
- ✅ Safari 16+ (macOS & iOS)
- ✅ Opera
- ❌ Internet Explorer

## Security

### VAPID Authentication
- Uses public/private key pair
- Prevents unauthorized push sending
- Identifies application to push services

### Subscription Privacy
- Subscriptions tied to user accounts
- Automatic cleanup on user deletion (CASCADE)
- Endpoint uniqueness per user

### Data Protection
- No sensitive data in push payload
- Links to app for full details
- Encrypted communication (HTTPS required)

## Performance

### Optimization
- Parallel push sending to multiple subscriptions
- Async notification creation (non-blocking)
- Automatic cleanup of invalid subscriptions

### Throttling
- Budget alerts: Once per threshold per month
- Group notifications: One per action
- No spam protection built-in

## Troubleshooting

### Notifications Not Received

1. **Check subscription:**
   ```javascript
   const { isSubscribed } = usePushNotifications();
   console.log('Subscribed:', isSubscribed);
   ```

2. **Verify VAPID keys match:**
   - Frontend and backend must use same key pair
   - Check environment variables

3. **Check browser console:**
   - Service worker errors
   - Permission status
   - Subscription errors

4. **Test backend:**
   ```bash
   node backend/scripts/test-push-notifications.js <user_id>
   ```

### Service Worker Not Registering

1. **HTTPS required** (except localhost)
2. **Check file path:** `/public/sw.js`
3. **Clear cache and re-register**
4. **Check browser console for errors**

### Permission Denied

- User must manually reset in browser settings
- Cannot be programmatically changed
- Provide clear instructions to user

## Future Enhancements

- [ ] Notification actions (e.g., "View", "Dismiss")
- [ ] Rich notifications with images
- [ ] Notification grouping/batching
- [ ] User preference for notification types
- [ ] Silent push for background sync
- [ ] Push notification analytics
- [ ] A/B testing for notification content
- [ ] Scheduled notifications

## Maintenance

### Cleanup Old Subscriptions
```sql
-- Remove subscriptions older than 90 days without activity
DELETE FROM push_subscriptions 
WHERE created_at < NOW() - INTERVAL '90 days';
```

### Monitor Push Success Rate
```javascript
// Add to sendPushNotification function
let successCount = 0;
let failureCount = 0;

// Track and log metrics
console.log(`Push success rate: ${(successCount / total) * 100}%`);
```

## Resources

- [Web Push API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [VAPID Specification](https://datatracker.ietf.org/doc/html/rfc8292)
- [web-push Library](https://github.com/web-push-libs/web-push)
