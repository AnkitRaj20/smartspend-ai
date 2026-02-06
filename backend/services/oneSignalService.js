const OneSignal = require('onesignal-node');

const ONESIGNAL_APP_ID = process.env.ONESIGNAL_APP_ID;
const ONESIGNAL_API_KEY = process.env.ONESIGNAL_API_KEY;

let client = null;

// Initialize OneSignal client
if (ONESIGNAL_APP_ID && ONESIGNAL_API_KEY) {
  client = new OneSignal.Client(ONESIGNAL_APP_ID, ONESIGNAL_API_KEY);
  console.log('✅ OneSignal client initialized');
} else {
  console.warn('⚠️  OneSignal credentials not configured');
}

/**
 * Send push notification to specific users
 * @param {string[]} userIds - Array of user IDs
 * @param {object} notification - Notification data
 * @returns {Promise<object>} OneSignal response
 */
async function sendNotification(userIds, { title, message, url, data = {} }) {
  if (!client) {
    console.error('❌ OneSignal client not initialized');
    return { success: false, error: 'OneSignal not configured' };
  }

  try {
    console.log(`📤 Sending OneSignal notification to ${userIds.length} user(s)`);
    console.log(`   User IDs: ${userIds.join(', ')}`);
    
    const notification = {
      contents: { en: message },
      headings: { en: title },
      include_external_user_ids: userIds,
      url: url || '/',
      data: data,
    };

    const response = await client.createNotification(notification);
    
    console.log(`✅ OneSignal notification sent successfully`);
    console.log(`   Recipients: ${response.body.recipients || 0}`);
    
    if (response.body.recipients === 0) {
      console.log(`⚠️  No recipients! Users may not have external_user_id set in OneSignal`);
      console.log(`   Check: https://dashboard.onesignal.com`);
    }
    
    return { success: true, response: response.body };
  } catch (error) {
    console.error('❌ OneSignal notification failed:', error.message);
    if (error.body) {
      console.error('   Error details:', JSON.stringify(error.body));
    }
    return { success: false, error: error.message };
  }
}

/**
 * Send notification to single user
 * @param {string} userId - User ID
 * @param {object} notification - Notification data
 * @returns {Promise<object>} OneSignal response
 */
async function sendToUser(userId, notification) {
  return sendNotification([userId], notification);
}

/**
 * Send notification to multiple users
 * @param {string[]} userIds - Array of user IDs
 * @param {object} notification - Notification data
 * @returns {Promise<object>} OneSignal response
 */
async function sendToUsers(userIds, notification) {
  return sendNotification(userIds, notification);
}

module.exports = {
  sendNotification,
  sendToUser,
  sendToUsers,
};
