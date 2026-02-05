const { query } = require('../config/database');

// Your subscription from the test page
const subscription = {
  endpoint: 'https://fcm.googleapis.com/fcm/send/dlFEKxHsI14:APA91bFmHJLsP1v4hJ0q2rM5dWGywutms_S4TSOJEds8smPNKhbUqXN2LGMKCGn5SgG9t_qEV2SmhuG7smHIAd5qHH8sz-9CJinzBLsEOsKWN59oOUcg2ItkcZnXn5nnXrLoDi0RZLLI',
  keys: {
    p256dh: 'BIR7uKQuE_vS5qyYQHSj20R1dmcZ9hQPswHxcgVDOni20sCm2n_wPq8NTqw53RGqLUjzOjinLWl4fqWX-0z9LQ4',
    auth: 'YJV01flhLCp1TFXrRBtwMA'
  }
};

const userId = process.argv[2];

if (!userId) {
  console.error('Usage: node save-subscription.js <user_id>');
  console.error('Example: node save-subscription.js 123e4567-e89b-12d3-a456-426614174000');
  process.exit(1);
}

(async () => {
  try {
    await query(
      `INSERT INTO push_subscriptions (user_id, endpoint, keys)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, endpoint) 
       DO UPDATE SET keys = $3, created_at = NOW()`,
      [userId, subscription.endpoint, JSON.stringify(subscription.keys)]
    );
    
    console.log('✅ Subscription saved to database!');
    console.log('User ID:', userId);
    console.log('Endpoint:', subscription.endpoint.substring(0, 50) + '...');
    
    // Test it
    const { sendPushNotification } = require('../controllers/notificationController');
    
    console.log('\n📤 Sending test notification...');
    await sendPushNotification(userId, {
      title: '🎉 Success!',
      body: 'Push notifications are working!',
      url: '/dashboard'
    });
    
    console.log('✅ Test notification sent! Check your browser.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
