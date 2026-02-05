# Service Worker Debug Guide

## ✅ Backend Test Passed!

The push notification was sent successfully from the backend. The issue is in the frontend service worker.

## 🔍 Debugging Steps

### 1. Check Service Worker Registration

Open browser console and run:
```javascript
navigator.serviceWorker.getRegistrations().then(registrations => {
  console.log('Service Workers:', registrations);
  registrations.forEach(reg => {
    console.log('SW State:', reg.active?.state);
    console.log('SW URL:', reg.active?.scriptURL);
  });
});
```

**Expected:** Should show service worker registered at `/sw.js`

### 2. Check Service Worker Status

In Chrome DevTools:
1. Open DevTools (F12)
2. Go to **Application** tab
3. Click **Service Workers** in left sidebar
4. Check if `/sw.js` is registered and **activated**

### 3. Force Service Worker Update

If service worker is cached, run:
```javascript
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(reg => reg.unregister());
}).then(() => {
  window.location.reload();
});
```

### 4. Check Push Subscription

```javascript
navigator.serviceWorker.ready.then(registration => {
  registration.pushManager.getSubscription().then(sub => {
    console.log('Subscription:', sub);
    console.log('Endpoint:', sub?.endpoint);
  });
});
```

### 5. Test Service Worker Manually

Open DevTools → Application → Service Workers → Click "Push" button next to your service worker

## 🐛 Common Issues

### Issue 1: Service Worker Not Updating
**Solution:** 
- Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
- Or unregister and reload (see step 3)

### Issue 2: Service Worker Not Receiving Push Events
**Solution:**
- Check if service worker is in "activated" state
- Check browser console for errors in service worker
- Make sure browser tab is open (some browsers require it)

### Issue 3: Notification Permission
**Solution:**
```javascript
console.log('Permission:', Notification.permission);
// Should be "granted"
```

If "denied", user must manually enable in browser settings.

## 🔧 Quick Fix

### Option 1: Unregister and Re-register Service Worker

Run in browser console:
```javascript
// Unregister all service workers
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(reg => reg.unregister());
  console.log('Unregistered all service workers');
}).then(() => {
  // Wait 2 seconds then reload
  setTimeout(() => window.location.reload(), 2000);
});
```

### Option 2: Clear Site Data

Chrome DevTools:
1. Application tab
2. Storage → Clear site data
3. Reload page

### Option 3: Check Service Worker Console

Chrome DevTools:
1. Application tab → Service Workers
2. Click "inspect" next to your service worker
3. Check console for errors

## 🧪 Manual Test

After fixing service worker, test with:
```bash
cd backend
node scripts/debug-push.js
```

You should see a notification appear!

## 📱 Browser-Specific Notes

### Chrome/Edge
- Notifications work even when tab is closed
- Check chrome://serviceworker-internals for debug info

### Firefox
- May require tab to be open
- Check about:serviceworkers for debug info

### Safari
- Requires macOS 13+ or iOS 16.4+
- May have stricter requirements

## ✅ Verification Checklist

- [ ] Service worker registered at `/sw.js`
- [ ] Service worker state is "activated"
- [ ] Push subscription exists
- [ ] Notification permission is "granted"
- [ ] No errors in service worker console
- [ ] Backend test script succeeds
- [ ] Browser tab is open (for some browsers)

## 🎯 Next Steps

1. **Unregister old service worker** (if any)
2. **Hard refresh** the page
3. **Re-subscribe** to push notifications
4. **Run test script** again
5. **Check for notification**

## 💡 Pro Tip

Keep DevTools open with Application → Service Workers visible while testing. You'll see real-time updates and errors.
