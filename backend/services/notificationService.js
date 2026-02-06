const { query } = require('../config/database');
const { sendToUser } = require('./oneSignalService');
const { sendPushNotification } = require('../controllers/notificationController');

/**
 * Create a notification for a user (with hybrid push notification)
 */
async function createNotification(userId, { type, title, message, data = null }) {
  try {
    const result = await query(
      `INSERT INTO notifications (user_id, type, title, message, data)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, type, title, message, data ? JSON.stringify(data) : null]
    );
    
    // Only send push for important notifications
    const shouldSendPush = ['budget_alert', 'group_update'].includes(type);
    
    if (shouldSendPush) {
      // Try OneSignal first (better mobile reliability)
      const oneSignalSent = await sendToUser(userId, {
        title,
        message,
        url: '/',
        data: data || {},
      }).catch(err => {
        console.error('OneSignal failed:', err);
        return { success: false };
      });
      
      // Fallback to web-push if OneSignal fails or not configured
      if (!oneSignalSent || !oneSignalSent.success) {
        console.log('Falling back to web-push');
        await sendPushNotification(userId, {
          title,
          body: message,
          data,
          url: '/',
        }).catch(err => console.error('Web-push also failed:', err));
      }
    }
    
    return result.rows[0];
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

/**
 * Create budget alert notification
 */
async function createBudgetAlertNotification(userId, percentage, spent, limit) {
  const title = percentage >= 100 ? '🚨 Budget Exceeded!' : '⚠️ Budget Alert';
  const message = percentage >= 100
    ? `You've exceeded your budget by ₹${(spent - limit).toFixed(2)}`
    : `You've used ${percentage}% of your budget (₹${spent.toFixed(2)} of ₹${limit.toFixed(2)})`;

  return createNotification(userId, {
    type: 'budget_alert',
    title,
    message,
    data: { percentage, spent, limit }
  });
}

/**
 * Create group update notification
 */
async function createGroupNotification(userId, groupName, action, amount = null) {
  const messages = {
    added: `You were added to group "${groupName}"`,
    expense_added: `New expense of ₹${amount} added to "${groupName}"`,
    settled: `Settlement of ₹${amount} in "${groupName}"`
  };

  return createNotification(userId, {
    type: 'group_update',
    title: '👥 Group Update',
    message: messages[action] || `Update in group "${groupName}"`,
    data: { groupName, action, amount }
  });
}

module.exports = {
  createNotification,
  createBudgetAlertNotification,
  createGroupNotification
};
