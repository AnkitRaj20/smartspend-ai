# Group Notification Fix

## Problem
When sending notifications to group members, if one member didn't have push notifications enabled, other members weren't receiving their notifications either.

## Root Cause
1. **Sequential Processing**: Notifications were sent one-by-one in a loop with `await`, blocking the entire process
2. **Blocking Response**: The API response waited for all notifications to complete before responding
3. **Error Propagation**: If one notification failed, it could affect the entire flow

## Solution Applied

### 1. **Parallel Notification Sending**
Changed from sequential to parallel processing:

**Before:**
```javascript
for (const member of membersResult.rows) {
  if (member.user_id !== req.user.id) {
    await createGroupNotification(...); // Blocks until complete
  }
}
```

**After:**
```javascript
const notificationPromises = membersResult.rows.map(member => 
  createGroupNotification(member.user_id, groupName, 'expense_added', amount)
    .catch(err => console.error(`Failed to notify user ${member.user_id}:`, err.message))
);

// Don't wait for notifications to complete
Promise.all(notificationPromises).catch(() => {});
```

### 2. **Non-Blocking Push Notifications**
Push notifications now run asynchronously without blocking the database transaction:

**Before:**
```javascript
const oneSignalSent = await sendToUser(...);
if (!oneSignalSent.success) {
  await sendPushNotification(...); // Blocks
}
```

**After:**
```javascript
sendPushToUser(userId, title, message, data).catch(err => 
  console.error(`Push notification failed for user ${userId}:`, err.message)
);
```

### 3. **Independent User Notifications**
Each user's notification is now completely independent:
- If User A has push enabled → Gets notification ✅
- If User B doesn't have push enabled → Doesn't get notification (expected)
- User A's notification is NOT affected by User B's status ✅

### 4. **Query Optimization**
Excluded the current user directly in the SQL query:

```javascript
// Before: Filtered in JavaScript loop
SELECT user_id FROM group_members WHERE group_id = $1 AND user_id IS NOT NULL

// After: Filtered in SQL
SELECT user_id FROM group_members 
WHERE group_id = $1 AND user_id IS NOT NULL AND user_id != $2
```

## Files Modified

1. **backend/services/notificationService.js**
   - Refactored `createNotification()` to send push asynchronously
   - Added `sendPushToUser()` helper function
   - Push notifications no longer block the notification creation

2. **backend/controllers/groupsController.js**
   - `createGroupExpense()`: Parallel notification sending
   - `createSettlement()`: Parallel notification sending
   - `addGroupMember()`: Async notification sending
   - `joinGroupByInvite()`: Async notification sending

## Benefits

✅ **Independent Notifications**: Each user receives notifications independently  
✅ **No Blocking**: API responses are instant, notifications happen in background  
✅ **Fault Tolerant**: One user's notification failure doesn't affect others  
✅ **Better Performance**: Parallel processing is faster than sequential  
✅ **Cleaner Logs**: Clear success/failure messages per user  

## Testing

To verify the fix:

1. Create a group with 3+ members
2. Have only 1-2 members enable push notifications
3. Add a group expense
4. **Expected Result**: Members with push enabled receive notifications immediately
5. **Expected Result**: Members without push enabled don't receive push (but still get in-app notifications)

## Technical Details

### Notification Flow
```
Group Expense Created
    ↓
Database Transaction Commits
    ↓
API Response Sent (instant)
    ↓
[Background] Notifications sent in parallel:
    ├─ User 1: In-app ✅ → OneSignal ✅ → Success
    ├─ User 2: In-app ✅ → OneSignal ❌ → Web-push ✅ → Success
    └─ User 3: In-app ✅ → OneSignal ❌ → Web-push ❌ → No push (OK)
```

### Error Handling
- Each notification has its own try-catch
- Errors are logged but don't propagate
- In-app notifications always succeed (database insert)
- Push notifications fail gracefully if user hasn't subscribed

## Notes

- In-app notifications are ALWAYS created (stored in database)
- Push notifications are "best effort" - sent if user has subscribed
- Users without push subscriptions still see notifications in the app
- The fix ensures push notification status of one user never affects another
