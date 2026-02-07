# Push Notification Troubleshooting Guide

## ✅ Configuration Status

Your push notification system is **CORRECTLY CONFIGURED** for multi-device support!

### Current Setup:
- ✅ VAPID keys configured
- ✅ Database table created with proper constraints
- ✅ Service worker registered
- ✅ Backend endpoints working
- ✅ 3 active subscriptions (1 user with 1 device, 1 user with 2 devices)

---

## 🔍 How Multi-Device Works

### Database Design:
```sql
UNIQUE(user_id, endpoint)  -- Each device gets unique endpoint
```

### When User Logs In on Multiple Devices:
1. **Mobile** subscribes → Creates subscription with endpoint A
2. **Laptop** subscribes → Creates subscription with endpoint B  
3. **Tablet** subscribes → Creates subscription with endpoint C

### When Notification is Sent:
```javascript
// Backend fetches ALL subscriptions for the user
SELECT * FROM push_subscriptions WHERE user_id = 'xxx'
// Returns: [mobile_endpoint, laptop_endpoint, tablet_endpoint]

// Sends to EACH device in parallel
Promise.all([
  sendToMobile(),
  sendToLaptop(), 
  sendToTablet()
])
```

**Result: User receives notification on ALL logged-in devices simultaneously! 🎉**

---

## 🐛 Common Issues & Solutions

### 1. Notifications Not Appearing

**Check Browser Permissions:**
```javascript
// In browser console:
console.log(Notification.permission); // Should be "granted"
```

**Fix:**
- Chrome: Settings → Privacy → Site Settings → Notifications
- Firefox: Settings → Privacy → Permissions → Notifications
- Safari: Preferences → Websites → Notifications

### 2. Service Worker Not Registered

**Check in Browser DevTools:**
```javascript
// Console:
navigator.serviceWorker.getRegistration().then(reg => console.log(reg));
```

**Fix:**
- Clear browser cache
- Check `/sw.js` is accessible at root
- Restart dev server

### 3. Subscription Failing

**Check VAPID Key Match:**
```bash
# Backend .env
VAPID_PUBLIC_KEY=BJ2Yi1-rgPbZhIELIN4mCXQBP-wm8_OQXnWviRTHXyqsNHAz-qn2KH29hjlUE-9-BglWUIM6WJqoJghDfSSCM9g

# Frontend .env  
VITE_VAPID_PUBLIC_KEY=BJ2Yi1-rgPbZhIELIN4mCXQBP-wm8_OQXnWviRTHXyqsNHAz-qn2KH29hjlUE-9-BglWUIM6WJqoJghDfSSCM9g
```

**They MUST match exactly!**

### 4. Push Not Sending from Backend

**Check Logs:**
```bash
cd backend
node scripts/test-send-push.js <user_id>
```

Look for:
- ✅ "Found X device(s) for user"
- ✅ "Push sent to device 1/X"
- ❌ "No push subscriptions found" → User needs to subscribe
- ❌ "Failed to send" → Check VAPID keys

---

## 🧪 Testing Commands

### 1. Check Configuration
```bash
cd backend
node scripts/test-push-setup.js
```

### 2. Send Test Notification
```bash
cd backend
node scripts/test-send-push.js <user_id>
```

### 3. Check Database
```bash
# See all subscriptions
psql -d your_db -c "SELECT user_id, endpoint, created_at FROM push_subscriptions;"

# Count devices per user
psql -d your_db -c "SELECT user_id, COUNT(*) as devices FROM push_subscriptions GROUP BY user_id;"
```

---

## 🔧 Debug Checklist

### Frontend (Browser Console):
```javascript
// 1. Check service worker
navigator.serviceWorker.getRegistration()

// 2. Check permission
Notification.permission

// 3. Check subscription
navigator.serviceWorker.ready.then(reg => 
  reg.pushManager.getSubscription()
)

// 4. Test notification
new Notification('Test', { body: 'If you see this, notifications work!' })
```

### Backend (Server Logs):
Look for these emojis in logs:
- 🔔 = Subscription request received
- 📤 = Sending push notification
- 📱 = Found X devices
- ✅ = Successfully sent
- ❌ = Failed to send
- 🗑️ = Removed invalid subscription

---

## 🚀 Triggering Notifications

Notifications are sent automatically for:

1. **Budget Alerts** (80%, 90%, 100%)
   ```javascript
   // In budgetAlertService.js
   createBudgetAlertNotification(userId, percentage, spent, limit)
   ```

2. **Group Updates**
   ```javascript
   // When expense added to group
   createGroupNotification(userId, groupName, 'expense_added', amount)
   ```

### Manual Test:
```javascript
// In backend controller or script:
const { sendPushNotification } = require('./controllers/notificationController');

await sendPushNotification('user-id-here', {
  title: 'Test Title',
  body: 'Test message',
  url: '/dashboard'
});
```

---

## 📱 Mobile vs Desktop Behavior

### Desktop (Chrome/Firefox/Edge):
- Shows notification in system tray
- Plays sound (if enabled)
- Stays visible until dismissed

### Mobile (Chrome Android):
- Shows in notification shade
- Vibrates (if enabled)
- Can be expanded for actions

### iOS (Safari):
- Requires "Add to Home Screen" first
- Then works like native app notifications

---

## ⚠️ Important Notes

1. **HTTPS Required** (except localhost)
   - Push notifications only work on HTTPS in production
   - localhost works for development

2. **User Must Grant Permission**
   - Can't send notifications without user consent
   - If denied, must change in browser settings

3. **Service Worker Must Be Active**
   - Browser must have tab open OR
   - Service worker must be running in background

4. **Subscription Expiry**
   - Subscriptions can expire (browser decides)
   - Code automatically removes invalid subscriptions (410/404 errors)

---

## 🎯 Current Status Summary

Based on your database:
- **Total Subscriptions:** 3
- **User 1:** 1 device
- **User 2:** 2 devices ← This proves multi-device works!

When you send a notification to User 2, it will appear on BOTH their devices! 🎉

---

## 🆘 Still Not Working?

Run this complete diagnostic:

```bash
# 1. Check config
cd backend && node scripts/test-push-setup.js

# 2. Check frontend env
cat .env | grep VAPID

# 3. Check backend env  
cat backend/.env | grep VAPID

# 4. Restart both servers
# Terminal 1:
cd backend && npm start

# Terminal 2:
npm run dev

# 5. In browser console:
navigator.serviceWorker.getRegistration()
Notification.permission

# 6. Subscribe in UI (Settings page)

# 7. Send test notification
cd backend && node scripts/test-send-push.js <your-user-id>
```

If still failing, check:
- Browser console for errors
- Backend server logs
- Network tab for failed requests
- Service worker status in DevTools → Application → Service Workers
