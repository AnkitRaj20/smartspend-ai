const webpush = require('web-push');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

// New subscription from test page
const subscription = {
  endpoint: 'https://fcm.googleapis.com/fcm/send/dlFEKxHsI14:APA91bFmHJLsP1v4hJ0q2rM5dWGywutms_S4TSOJEds8smPNKhbUqXN2LGMKCGn5SgG9t_qEV2SmhuG7smHIAd5qHH8sz-9CJinzBLsEOsKWN59oOUcg2ItkcZnXn5nnXrLoDi0RZLLI',
  keys: {
    p256dh: 'BIR7uKQuE_vS5qyYQHSj20R1dmcZ9hQPswHxcgVDOni20sCm2n_wPq8NTqw53RGqLUjzOjinLWl4fqWX-0z9LQ4',
    auth: 'YJV01flhLCp1TFXrRBtwMA'
  }
};

webpush.setVapidDetails(
  process.env.VAPID_MAILTO || 'mailto:test@example.com',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

const payload = JSON.stringify({
  title: '🎉 Success!',
  body: 'Push notifications are working perfectly!',
  icon: '/favicon.png',
  url: '/dashboard',
  data: { test: true }
});

console.log('📤 Sending notification...\n');

webpush.sendNotification(subscription, payload)
  .then(() => {
    console.log('✅ SUCCESS! Check your browser for the notification.\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error.message);
    if (error.statusCode) console.error('Status:', error.statusCode);
    process.exit(1);
  });
