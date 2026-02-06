# OneSignal Implementation Guide

## Step 1: Create OneSignal Account (5 minutes)

1. Go to https://onesignal.com
2. Click "Get Started Free"
3. Sign up with email or Google
4. Create new app:
   - App Name: "SmartSpend AI" or "Finoryx"
   - Select "Web Push"
5. You'll get:
   - **App ID** (looks like: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
   - **REST API Key** (looks like: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx)

## Step 2: Configure Web Push

1. In OneSignal dashboard → Settings → Platforms → Web Push
2. Site Setup:
   - **Site Name:** SmartSpend AI
   - **Site URL:** https://your-production-domain.com
   - **Auto Resubscribe:** ON
   - **Default Notification Icon:** Upload your logo (optional)

3. Advanced Settings:
   - **Prompt Settings:** Slide Prompt (recommended)
   - **Welcome Notification:** OFF (we'll handle this)

4. Save configuration

## Step 3: Add Environment Variables

### Frontend (.env)
```bash
VITE_ONESIGNAL_APP_ID=your-app-id-here
```

### Backend (backend/.env)
```bash
ONESIGNAL_APP_ID=your-app-id-here
ONESIGNAL_API_KEY=your-rest-api-key-here
```

## Step 4: Frontend Integration (Already Done)

Files created:
- `src/services/oneSignalService.ts` - OneSignal initialization
- `src/hooks/useOneSignal.ts` - React hook for OneSignal
- Updated `src/main.tsx` - Initialize OneSignal on app start

## Step 5: Backend Integration (Already Done)

Files created:
- `backend/services/oneSignalService.js` - Send notifications via OneSignal
- Updated `backend/services/notificationService.js` - Use OneSignal instead of web-push

## Step 6: Remove Old Web Push (Optional)

After OneSignal is working, you can remove:
- `backend/controllers/notificationController.js` - Old push functions
- `backend/migrations/019_create_push_subscriptions.sql` - Old table
- `src/hooks/usePushNotifications.ts` - Old hook
- `src/components/PushNotificationSettings.tsx` - Old component

## Step 7: Test

### Test on Desktop:
1. Open app in browser
2. Allow notifications when prompted
3. Add a group expense
4. Should receive notification ✅

### Test on Android:
1. Open app in Chrome
2. Allow notifications when prompted
3. Add a group expense from desktop
4. Should receive notification ✅

### Test Multi-Device:
1. Login on Mac and Android
2. Add group expense from Mac
3. Both devices should receive notification ✅

## Step 8: Monitor

OneSignal Dashboard → Delivery:
- See delivery rate
- See click-through rate
- See device breakdown
- Debug failed notifications

## Troubleshooting

### Issue: "App ID not found"
**Fix:** Check VITE_ONESIGNAL_APP_ID in frontend .env

### Issue: "Unauthorized"
**Fix:** Check ONESIGNAL_API_KEY in backend .env

### Issue: "User not subscribed"
**Fix:** User needs to allow notifications in browser

### Issue: "Notification not received"
**Fix:** Check OneSignal dashboard → Delivery for errors

## Migration from Old System

### Option 1: Gradual Migration
1. Keep both systems running
2. New users use OneSignal
3. Old users gradually migrate

### Option 2: Force Migration
1. Deploy OneSignal
2. All users re-subscribe
3. Remove old system

**Recommended: Option 2** (cleaner, simpler)

## Cost

- **Free forever** for unlimited notifications
- No credit card required
- All features included

## Support

- Documentation: https://documentation.onesignal.com
- Support: support@onesignal.com
- Community: https://onesignal.com/community

## Next Steps

1. Get App ID and API Key from OneSignal
2. Add to .env files
3. Deploy frontend and backend
4. Test notifications
5. Remove old web-push system (optional)

**That's it! Notifications will now work reliably on all devices.**
