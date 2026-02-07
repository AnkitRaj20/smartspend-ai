# Mobile Push Notifications Not Working - Fix Guide

## Issue
Push notifications work on Mac/Desktop but not on mobile device.

## Root Cause
Mobile browsers (especially iOS Safari and Chrome on Android) have stricter requirements for push notifications.

---

## Android Chrome - Fix Steps

### 1. Check if Subscribed
Go to: `https://your-domain.com/settings?debug=true`
- Click "Run Diagnostics"
- Look for "✅ Push subscription exists"

If you see "❌ Not subscribed":

### 2. Enable Notifications
1. Go to Settings page
2. Scroll to "Device Notifications"
3. Toggle "Push Notifications" ON
4. Allow when prompted

### 3. Check Browser Permissions
1. Tap the lock icon in address bar
2. Tap "Permissions"
3. Find "Notifications"
4. Set to "Allow"

### 4. Check System Settings
1. Open Android Settings
2. Apps → Chrome → Notifications
3. Make sure notifications are enabled

### 5. Test
Add a group expense and check if notification appears.

---

## iOS Safari - Special Requirements

### ⚠️ IMPORTANT: iOS Safari Limitations

iOS Safari has strict requirements:
1. **Must add to Home Screen first** (PWA mode)
2. **Only works in standalone mode** (not in browser)
3. **Requires iOS 16.4+**

### Steps for iOS:

#### 1. Add to Home Screen
1. Open your app in Safari
2. Tap the Share button (square with arrow)
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add"

#### 2. Open from Home Screen
1. Close Safari completely
2. Open the app from your Home Screen icon
3. **Do NOT use Safari browser**

#### 3. Enable Notifications
1. In the PWA app, go to Settings
2. Enable "Push Notifications"
3. Allow when prompted

#### 4. Check iOS Settings
1. Open iOS Settings
2. Scroll to your app name
3. Tap "Notifications"
4. Enable "Allow Notifications"

#### 5. Test
Add a group expense and check notification.

---

## Common Mobile Issues

### Issue 1: "Service Worker not registered"
**Android:**
- Clear browser cache
- Refresh page (pull down)

**iOS:**
- Must use PWA (Home Screen app)
- Reinstall PWA if needed

### Issue 2: "Permission denied"
**Android:**
- Settings → Apps → Chrome → Permissions → Notifications → Allow
- Or: Chrome → Site Settings → Notifications → Allow

**iOS:**
- Settings → [Your App Name] → Notifications → Allow

### Issue 3: "Subscription exists but no notification"
**Check backend logs:**
```bash
# Should see:
📱 Found X device(s) for user xxx
✅ Push sent to device 1/X
```

If you see "📱 Found 0 device(s)":
- Subscription not saved in database
- Re-subscribe in Settings

### Issue 4: "Works in browser but not PWA" (iOS)
- This is normal for iOS
- iOS only supports push in PWA mode
- Must use Home Screen app

---

## Debug on Mobile

### 1. Enable Debug Panel
Go to: `https://your-domain.com/settings?debug=true`

### 2. Run Diagnostics
Tap "🔍 Run Diagnostics"

### 3. Check Each Step
Look for:
- ✅ Service Worker registered
- ✅ Push Manager supported
- ✅ Permission granted
- ✅ Push subscription exists
- ✅ Test notification sent

### 4. Test Browser Notification
Tap "🧪 Test Browser"
- If this works → Backend issue
- If this fails → Browser/permission issue

---

## Mobile Browser Support

| Browser | Android | iOS |
|---------|---------|-----|
| Chrome | ✅ Full support | ❌ Not available |
| Firefox | ✅ Full support | ❌ Not available |
| Safari | ❌ Not available | ✅ PWA only (iOS 16.4+) |
| Edge | ✅ Full support | ❌ Not available |

**Key Points:**
- Android: Works in any browser
- iOS: Only Safari PWA mode
- iOS: Must add to Home Screen first

---

## Verify Subscription in Database

Check if mobile device is subscribed:

```sql
-- Check subscriptions for your user
SELECT 
  user_id,
  endpoint,
  created_at
FROM push_subscriptions
WHERE user_id = 'your-user-id';
```

You should see:
- Mac endpoint (starts with https://fcm.googleapis.com or similar)
- Mobile endpoint (different URL)

If mobile endpoint is missing → Not subscribed on mobile!

---

## Test Flow for Mobile

### Android:
1. Open app in Chrome
2. Go to Settings
3. Enable Push Notifications
4. Allow permission
5. Go to Settings?debug=true
6. Run diagnostics (should be all ✅)
7. Add group expense
8. Check notification appears

### iOS:
1. Open app in Safari
2. Add to Home Screen
3. Open from Home Screen (not Safari!)
4. Go to Settings
5. Enable Push Notifications
6. Allow permission
7. Go to Settings?debug=true
8. Run diagnostics (should be all ✅)
9. Add group expense
10. Check notification appears

---

## Still Not Working?

### Check These:

1. **Backend logs** - Look for:
   ```
   📱 Found 2 device(s) for user xxx
   ✅ Push sent to device 1/2  ← Mac
   ✅ Push sent to device 2/2  ← Mobile
   ```

2. **Database** - Check subscriptions:
   ```sql
   SELECT COUNT(*) FROM push_subscriptions WHERE user_id = 'your-id';
   -- Should be 2 (Mac + Mobile)
   ```

3. **Mobile browser console** (Android):
   - Chrome → Menu → More tools → Developer tools
   - Check for errors

4. **iOS Debug** (requires Mac):
   - Safari → Develop → [Your iPhone] → [Your App]
   - Check console for errors

---

## Quick Checklist

**Android:**
- [ ] HTTPS enabled
- [ ] Notifications allowed in Chrome
- [ ] Notifications allowed in Android Settings
- [ ] Subscribed in app Settings
- [ ] Debug panel shows all ✅

**iOS:**
- [ ] iOS 16.4 or higher
- [ ] Added to Home Screen
- [ ] Opened from Home Screen (not Safari)
- [ ] Notifications allowed in iOS Settings
- [ ] Subscribed in app Settings
- [ ] Debug panel shows all ✅

---

## Expected Behavior

When you add a group expense:
- **Mac**: Notification appears immediately
- **Mobile**: Notification appears immediately
- **Both**: Should receive at the same time

If Mac works but mobile doesn't:
1. Mobile not subscribed → Check database
2. Mobile subscription invalid → Re-subscribe
3. Mobile browser restrictions → Check browser support table
