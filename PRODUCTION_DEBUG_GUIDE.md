# Production Push Notification Debugging Guide

## Quick Debug Steps

### 1. Enable Debug Panel in Production
Go to: `https://your-domain.com/settings?debug=true`

This will show the debug panel in the bottom-right corner.

### 2. Run Diagnostics
Click **"🔍 Run Diagnostics"** button. It will check:
- ✅ Service Worker registration
- ✅ Push Manager support
- ✅ Notification permission
- ✅ Push subscription status
- ✅ VAPID key configuration
- ✅ Backend connection
- ✅ Send test notification

### 3. Common Issues & Fixes

#### ❌ "Service Worker not registered"
**Fix:** Refresh the page (Ctrl+F5 or Cmd+Shift+R)

#### ❌ "Notifications blocked"
**Fix:** 
- Chrome: Click lock icon in address bar → Site settings → Notifications → Allow
- Firefox: Click shield icon → Permissions → Notifications → Allow
- Safari: Safari → Preferences → Websites → Notifications → Allow

#### ❌ "Not subscribed to push notifications"
**Fix:** 
1. Click **"🔔 Request Permission"** button
2. Allow notifications when prompted
3. Go to Notifications tab
4. Enable "Push Notifications" toggle

#### ❌ "VITE_VAPID_PUBLIC_KEY not set"
**Fix:** Check your production environment variables:
```bash
VITE_VAPID_PUBLIC_KEY=BJ2Yi1-rgPbZhIELIN4mCXQBP-wm8_OQXnWviRTHXyqsNHAz-qn2KH29hjlUE-9-BglWUIM6WJqoJghDfSSCM9g
```

#### ❌ "Backend error: 401"
**Fix:** You're not logged in. Login and try again.

#### ❌ "Test failed: endpoint not found"
**Fix:** Backend test endpoint not deployed. Deploy latest backend code.

### 4. Test Browser Notification
Click **"🧪 Test Browser"** button. If you see a notification, browser notifications work!

If this works but push doesn't, the issue is with:
- Backend VAPID keys
- Subscription not saved in database
- Backend not sending notifications

### 5. Check Backend Logs
When adding group expense, look for:
```
📢 Notifying X members about new expense
📤 Sending notification to user xxx
📱 Found X device(s) for user xxx
✅ Push sent to device 1/X
```

If you see **"📱 Found 0 device(s)"** → User not subscribed!

### 6. Manual Backend Test
```bash
# SSH into your production server
cd backend

# Check config
node scripts/test-push-setup.js

# Send test notification
node scripts/test-send-push.js <your-user-id>
```

## Production Checklist

- [ ] HTTPS enabled (required for service workers)
- [ ] `/sw.js` accessible at root URL
- [ ] Backend `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` set
- [ ] Frontend `VITE_VAPID_PUBLIC_KEY` matches backend
- [ ] Both servers restarted after env changes
- [ ] User granted notification permission
- [ ] User subscribed in Settings
- [ ] Test endpoint deployed: `POST /api/notifications/test-push`

## Debug Panel Features

### Buttons:
1. **🔍 Run Diagnostics** - Full system check
2. **🧪 Test Browser** - Test browser notification (bypasses backend)
3. **🔔 Request Permission** - Request notification permission
4. **🗑️ Clear** - Clear logs

### What to Look For:
- All ✅ = Everything working
- Any ❌ = Issue found (read the message)
- 💡 = Suggestion to fix

## Still Not Working?

### Check These:

1. **Browser Console** (F12 → Console tab)
   - Look for errors
   - Check service worker status

2. **Network Tab** (F12 → Network tab)
   - Filter by "subscribe"
   - Check if request succeeds (200 status)

3. **Application Tab** (F12 → Application → Service Workers)
   - Should show "activated and running"
   - Check Push Messaging subscription

4. **Backend Logs**
   - Should show emojis when notifications sent
   - Look for errors

## Quick Test Flow

1. Go to `https://your-domain.com/settings?debug=true`
2. Click "Run Diagnostics"
3. If all ✅, add a group expense
4. Check if notification appears
5. If not, check backend logs

## Remove Debug Panel

After fixing, remove `?debug=true` from URL or set:
```typescript
// In Settings.tsx, change to:
{import.meta.env.DEV && <PushDebugPanel />}
```

This hides it in production.
