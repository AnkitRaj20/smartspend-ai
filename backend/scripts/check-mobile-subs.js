require('dotenv').config();
const { query } = require('../config/database');

(async () => {
  try {
    console.log('\n📱 Checking Mobile Push Subscriptions\n');
    
    // Get all subscriptions
    const result = await query(`
      SELECT 
        user_id,
        endpoint,
        created_at,
        CASE 
          WHEN endpoint LIKE '%android%' THEN '🤖 Android'
          WHEN endpoint LIKE '%apple%' THEN '🍎 iOS'
          WHEN endpoint LIKE '%fcm.googleapis.com%' THEN '📱 Mobile (FCM)'
          ELSE '💻 Desktop'
        END as device_type
      FROM push_subscriptions
      ORDER BY user_id, created_at DESC
    `);
    
    if (result.rows.length === 0) {
      console.log('❌ No push subscriptions found\n');
      process.exit(0);
    }
    
    console.log(`Found ${result.rows.length} subscription(s):\n`);
    
    // Group by user
    const byUser = {};
    result.rows.forEach(row => {
      if (!byUser[row.user_id]) {
        byUser[row.user_id] = [];
      }
      byUser[row.user_id].push(row);
    });
    
    Object.keys(byUser).forEach(userId => {
      console.log(`👤 User: ${userId}`);
      console.log(`   Devices: ${byUser[userId].length}`);
      byUser[userId].forEach((sub, i) => {
        console.log(`   ${i + 1}. ${sub.device_type}`);
        console.log(`      Endpoint: ${sub.endpoint.substring(0, 60)}...`);
        console.log(`      Created: ${sub.created_at}`);
      });
      console.log('');
    });
    
    // Check for Android specifically
    const androidSubs = result.rows.filter(r => 
      r.endpoint.includes('android') || 
      r.endpoint.includes('fcm.googleapis.com')
    );
    
    if (androidSubs.length > 0) {
      console.log(`✅ Found ${androidSubs.length} Android subscription(s)`);
    } else {
      console.log('⚠️  No Android subscriptions found');
      console.log('💡 Make sure to subscribe on Android device');
    }
    
    console.log('\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
