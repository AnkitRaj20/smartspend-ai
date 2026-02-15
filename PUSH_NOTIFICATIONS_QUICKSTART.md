# Push Notifications - Quick Start Guide

## ✅ Implementation Complete

Push notifications are now fully implemented and integrated throughout the application.

## 🚀 Quick Setup

### 1. Environment Variables Already Configured
- Frontend: `VITE_VAPID_PUBLIC_KEY` in `.env`
- Backend: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_MAILTO` in `backend/.env`

### 2. Database Migration
The `push_subscriptions` table is already created via migration `019_create_push_subscriptions.sql`

### 3. Test Push Notifications

**Option A: From Frontend**
```typescript
import { usePushNotifications } from '@/hooks/usePushNotifications';

const { subscribeUser } = usePushNotifications();
await subscribeUser(); // Request permission and subscribe
```

**Option B: Use Settings Component**
```typescript
import { PushNotificationSettings } from '@/components/PushNotificationSettings';

// Add to your settings page
<PushNotificationSettings />
```

**Option C: Test from Backend**
```bash
# Get user ID from database
node backend/scripts/test-push-notifications.js <user_id>
```

## 📱 Where Notifications Are Sent

Push notifications are automatically sent for:

### 1. Expense Creation
- **Trigger:** User creates an expense or income
- **Location:** `backend/controllers/expensesController.js` → `createExpense()`
- **Message:** "Expense of ₹{amount} for {description} added successfully"

### 2. Budget Alerts
- **Trigger:** User reaches 80% or 100% of budget
- **Location:** `backend/services/budgetAlertService.js` → `checkAndSendBudgetAlert()`
- **Messages:**
  - 80%: "You've used 80% of your budget (₹X of ₹Y)"
  - 100%: "You've exceeded your budget by ₹X"

### 3. Group Updates
- **Trigger:** Member added, expense created, or settlement recorded
- **Location:** `backend/controllers/groupsController.js`
- **Messages:**
  - "You were added to group {name}"
  - "New expense of ₹{amount} added to {group}"
  - "Settlement of ₹{amount} in {group}"

## 🔧 How It Works

### Frontend Flow
1. Service worker registered in `src/main.tsx`
2. User subscribes via `usePushNotifications` hook
3. Subscription sent to backend `/api/notifications/subscribe`
4. Service worker (`public/sw.js`) listens for push events

### Backend Flow
1. Notification created via `notificationService.createNotification()`
2. Automatically calls `sendPushNotification()` from controller
3. Retrieves user's push subscriptions from database
4. Sends push to all user's devices using `web-push` library
5. Invalid subscriptions automatically cleaned up

## 🧪 Testing Checklist

- [ ] Subscribe to notifications from frontend
- [ ] Create an expense → Should receive notification
- [ ] Add member to group → Member should receive notification
- [ ] Create group expense → All members should receive notification
- [ ] Exceed budget → Should receive budget alert
- [ ] Run test script: `node backend/scripts/test-push-notifications.js <user_id>`

## 📚 Documentation

- **Complete Guide:** `PUSH_NOTIFICATION_SYSTEM.md`
- **Implementation Details:** `NOTIFICATION_IMPLEMENTATION.md`
- **API Reference:** See backend routes in `backend/routes/notifications.js`

## 🐛 Troubleshooting

### Notifications Not Received?

1. **Check subscription status:**
   ```javascript
   const { isSubscribed, permission } = usePushNotifications();
   console.log({ isSubscribed, permission });
   ```

2. **Verify database:**
   ```sql
   SELECT * FROM push_subscriptions WHERE user_id = '<user_id>';
   ```

3. **Check browser console** for errors

4. **Ensure HTTPS** (required for push notifications, except localhost)

5. **Test backend directly:**
   ```bash
   node backend/scripts/test-push-notifications.js <user_id>
   ```

### Permission Denied?
- User must manually enable in browser settings
- Cannot be changed programmatically
- Provide instructions to user

## 🎯 Next Steps

1. Add `<PushNotificationSettings />` to your settings page
2. Test notifications by creating expenses
3. Monitor push subscription count in database
4. Customize notification messages as needed

## 📝 Code Examples

### Subscribe User
```typescript
import { usePushNotifications } from '@/hooks/usePushNotifications';

function MyComponent() {
  const { subscribeUser, isSubscribed } = usePushNotifications();
  
  const handleEnable = async () => {
    const success = await subscribeUser();
    if (success) {
      console.log('Subscribed!');
    }
  };
  
  return (
    <button onClick={handleEnable} disabled={isSubscribed}>
      Enable Notifications
    </button>
  );
}
```

### Send Custom Notification (Backend)
```javascript
const { sendPushNotification } = require('./controllers/notificationController');

await sendPushNotification(userId, {
  title: 'Custom Title',
  body: 'Custom message',
  url: '/target-page',
  data: { customKey: 'value' }
});
```

## ✨ Features Implemented

- ✅ VAPID authentication
- ✅ Service worker with push event handling
- ✅ Subscription management (subscribe/unsubscribe)
- ✅ Automatic push on expense creation
- ✅ Automatic push on budget alerts
- ✅ Automatic push on group updates
- ✅ Invalid subscription cleanup
- ✅ Multi-device support
- ✅ Error handling and logging
- ✅ Test script for verification

## 🔒 Security

- VAPID keys secure push endpoint
- Subscriptions tied to authenticated users
- HTTPS required (except localhost)
- No sensitive data in push payload
- Automatic cleanup of invalid subscriptions

---

**Status:** ✅ Production Ready

For detailed documentation, see `PUSH_NOTIFICATION_SYSTEM.md`
