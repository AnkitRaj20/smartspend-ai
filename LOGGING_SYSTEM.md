# Activity & Error Logging System

Complete logging system using Winston with database storage for tracking user activities and errors.

## Features

### Activity Logging
- Tracks all important user actions
- Stores user ID, action type, resource details
- Captures IP address, user agent, endpoint
- Logs to both database and rotating files

### Error Logging
- Captures all application errors
- Stores stack traces for debugging
- Links errors to users when available
- Logs to database and separate error files

## Database Tables

### activity_logs
- `user_id` - User who performed action
- `action` - Action type (CREATE_EXPENSE, UPDATE_EXPENSE, etc.)
- `resource_type` - Type of resource (expense, user, group)
- `resource_id` - ID of affected resource
- `details` - JSON with request body, params, query
- `ip_address` - User's IP address
- `user_agent` - Browser/client info
- `method` - HTTP method
- `endpoint` - API endpoint
- `status_code` - Response status
- `created_at` - Timestamp

### error_logs
- `user_id` - User who encountered error
- `error_message` - Error message
- `stack_trace` - Full stack trace
- `endpoint` - Where error occurred
- `method` - HTTP method
- `status_code` - Error status code
- `user_agent` - Browser/client info
- `ip_address` - User's IP address
- `created_at` - Timestamp

## Usage

### Adding Activity Logging to Routes

```javascript
const { activityLogger } = require('../middleware/activityLogger');

// Add to any route
router.post('/', 
  authenticate, 
  activityLogger('CREATE_EXPENSE', 'expense'),
  createExpense
);

router.put('/:id', 
  authenticate, 
  activityLogger('UPDATE_EXPENSE', 'expense'),
  updateExpense
);
```

### Manual Activity Logging

```javascript
const { logActivity } = require('../config/logger');

logActivity(userId, 'CUSTOM_ACTION', {
  resourceType: 'expense',
  resourceId: expenseId,
  data: { amount: 100 },
  ipAddress: req.ip,
  userAgent: req.headers['user-agent']
});
```

### Manual Error Logging

```javascript
const { logError } = require('../config/logger');

try {
  // Your code
} catch (error) {
  logError(error, {
    userId: req.user?.id,
    endpoint: req.originalUrl,
    method: req.method,
    statusCode: 500
  });
}
```

## Action Types

Common action types used:
- `USER_REGISTER` - New user registration
- `USER_LOGIN` - User login
- `USER_LOGOUT` - User logout
- `CREATE_EXPENSE` - Create expense
- `UPDATE_EXPENSE` - Update expense
- `DELETE_EXPENSE` - Delete expense
- `BULK_DELETE_EXPENSES` - Bulk delete
- `BULK_UPDATE_EXPENSES` - Bulk update
- `UPDATE_PROFILE` - Profile update
- `CHANGE_PASSWORD` - Password change
- `CREATE_GROUP` - Create group
- `UPDATE_GROUP` - Update group
- `DELETE_GROUP` - Delete group

## File Logs

Logs are stored in `backend/logs/`:
- `combined-YYYY-MM-DD.log` - All logs
- `error-YYYY-MM-DD.log` - Error logs only
- `exceptions.log` - Uncaught exceptions
- `rejections.log` - Unhandled promise rejections

Files rotate daily and are kept for 14 days.

## Admin Dashboard

View logs in admin dashboard:
- Activity Logs tab - All user activities
- Error Logs tab - All application errors
- Filter by user, action, date
- Export logs to CSV

## Benefits

1. **Debugging** - Full stack traces for all errors
2. **Audit Trail** - Track all user actions
3. **Security** - Monitor suspicious activities
4. **Compliance** - Meet audit requirements
5. **Analytics** - Understand user behavior
6. **Troubleshooting** - Reproduce issues from logs
