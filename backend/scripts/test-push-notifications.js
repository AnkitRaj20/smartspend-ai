const { query } = require('../config/database');
const { sendPushNotification } = require('../controllers/notificationController');

/**
 * Test push notification system
 * Usage: node backend/scripts/test-push-notifications.js <user_id>
 */
async function testPushNotifications() {
  const userId = process.argv[2];

  if (!userId) {
    console.error('Usage: node test-push-notifications.js <user_id>');
    process.exit(1);
  }

  try {
    console.log(`Testing push notifications for user: ${userId}`);

    // Check if user has subscriptions
    const result = await query(
      'SELECT COUNT(*) as count FROM push_subscriptions WHERE user_id = $1',
      [userId]
    );

    const subscriptionCount = parseInt(result.rows[0].count);
    console.log(`User has ${subscriptionCount} push subscription(s)`);

    if (subscriptionCount === 0) {
      console.log('⚠️  User has no push subscriptions. Please subscribe from the app first.');
      process.exit(0);
    }

    // Send test notification
    console.log('Sending test notification...');
    await sendPushNotification(userId, {
      title: '🧪 Test Notification',
      body: 'This is a test push notification from SmartSpend AI',
      url: '/dashboard',
      data: { test: true },
    });

    console.log('✅ Test notification sent successfully!');
    console.log('Check your device for the notification.');
  } catch (error) {
    console.error('❌ Error testing push notifications:', error);
  } finally {
    process.exit(0);
  }
}

testPushNotifications();
