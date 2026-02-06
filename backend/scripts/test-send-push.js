require('dotenv').config();
const { sendPushNotification } = require('../controllers/notificationController');
const { query } = require('../config/database');

const testUserId = process.argv[2];

if (!testUserId) {
  console.log('Usage: node test-send-push.js <user_id>');
  console.log('\nAvailable users with subscriptions:');
  
  (async () => {
    const users = await query('SELECT DISTINCT user_id FROM push_subscriptions');
    users.rows.forEach(row => console.log(`  - ${row.user_id}`));
    process.exit(0);
  })();
} else {
  (async () => {
    try {
      console.log(`\n🔔 Sending test notification to user: ${testUserId}\n`);
      
      await sendPushNotification(testUserId, {
        title: '🧪 Test Notification',
        body: 'This is a test push notification from SmartSpend AI!',
        icon: '/favicon.png',
        url: '/',
        data: { test: true, timestamp: Date.now() }
      });
      
      console.log('\n✅ Test notification sent successfully!\n');
      process.exit(0);
    } catch (error) {
      console.error('\n❌ Error sending test notification:', error);
      process.exit(1);
    }
  })();
}
