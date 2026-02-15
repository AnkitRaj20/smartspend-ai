require('dotenv').config();
const webpush = require('web-push');

console.log('\n🔍 Push Notification Configuration Check\n');
console.log('==========================================');

// Check VAPID keys
const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const mailto = process.env.VAPID_MAILTO;

console.log('✓ VAPID_PUBLIC_KEY:', publicKey ? '✅ Set' : '❌ Missing');
console.log('✓ VAPID_PRIVATE_KEY:', privateKey ? '✅ Set' : '❌ Missing');
console.log('✓ VAPID_MAILTO:', mailto || '⚠️  Using default');

if (publicKey && privateKey) {
  try {
    webpush.setVapidDetails(
      mailto || 'mailto:test@example.com',
      publicKey,
      privateKey
    );
    console.log('\n✅ VAPID keys are valid and configured correctly!\n');
  } catch (error) {
    console.error('\n❌ Error configuring VAPID keys:', error.message, '\n');
  }
} else {
  console.log('\n❌ VAPID keys are missing. Generate them with:');
  console.log('   npx web-push generate-vapid-keys\n');
}

// Check database connection
const { query } = require('../config/database');

(async () => {
  try {
    const result = await query('SELECT COUNT(*) FROM push_subscriptions');
    console.log(`📊 Push subscriptions in database: ${result.rows[0].count}`);
    
    const users = await query('SELECT user_id, COUNT(*) as devices FROM push_subscriptions GROUP BY user_id');
    if (users.rows.length > 0) {
      console.log('\n👥 Users with push subscriptions:');
      users.rows.forEach(row => {
        console.log(`   User ${row.user_id}: ${row.devices} device(s)`);
      });
    }
    
    console.log('\n✅ Database connection successful!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database error:', error.message, '\n');
    process.exit(1);
  }
})();
