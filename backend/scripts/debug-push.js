const webpush = require('web-push');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

// Your subscription from the database
const subscription = {
  endpoint: 'https://fcm.googleapis.com/fcm/send/cr3UG0hFtQw:APA91bGyUNv1POs3anmvfdbeJAQggcMQXJmoUNEbegCzAjpTFuoyIv7Hy6VUPcLptxlz2uQWbVxUKsbpZgnQMvbLbenDO8Ikx1CCAN8J12FFGEWY0it8FsaW5SbzndPreDor4TRq6kuB',
  keys: {
    auth: 'fXsiYIIu_tQfhqHyjMCu-A',
    p256dh: 'BF0XaWKNNTUG79PluzOQHlEn_iOF_ZjRKS2_IQ31-cqnzMZI5r_q27438lXwuKuHJh-EEeDwRZ-oL1h7Dqsnoj0'
  }
};

console.log('Environment check:');
console.log('VAPID_PUBLIC_KEY:', process.env.VAPID_PUBLIC_KEY ? 'Set ✓' : 'Missing ✗');
console.log('VAPID_PRIVATE_KEY:', process.env.VAPID_PRIVATE_KEY ? 'Set ✓' : 'Missing ✗');
console.log('VAPID_MAILTO:', process.env.VAPID_MAILTO || 'Not set');

if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
  console.error('\n❌ VAPID keys not found in environment!');
  process.exit(1);
}

// Set VAPID details
webpush.setVapidDetails(
  process.env.VAPID_MAILTO || 'mailto:test@example.com',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

const payload = JSON.stringify({
  title: '🧪 Debug Test Notification',
  body: 'If you see this, push notifications are working!',
  icon: '/favicon.png',
  url: '/dashboard',
  data: { test: true, timestamp: Date.now() }
});

console.log('\n📤 Sending test notification...');
console.log('Endpoint:', subscription.endpoint.substring(0, 50) + '...');
console.log('Payload:', payload);

webpush.sendNotification(subscription, payload)
  .then(() => {
    console.log('\n✅ Push notification sent successfully!');
    console.log('Check your browser/device for the notification.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error sending push notification:');
    console.error('Status Code:', error.statusCode);
    console.error('Message:', error.message);
    console.error('Body:', error.body);
    
    if (error.statusCode === 401) {
      console.error('\n💡 This is an authentication error. Possible causes:');
      console.error('   - VAPID keys don\'t match between frontend and backend');
      console.error('   - Subscription was created with different VAPID key');
      console.error('   - VAPID keys are incorrect');
    } else if (error.statusCode === 404 || error.statusCode === 410) {
      console.error('\n💡 Subscription is expired or invalid');
      console.error('   - User needs to re-subscribe');
    }
    
    process.exit(1);
  });
