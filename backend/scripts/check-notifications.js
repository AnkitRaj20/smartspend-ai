const { query } = require('../config/database');

async function checkNotifications() {
  try {
    console.log('Checking notifications...\n');
    
    const result = await query(
      'SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10'
    );
    
    console.log(`Found ${result.rows.length} notifications:\n`);
    
    result.rows.forEach((notif, index) => {
      console.log(`${index + 1}. ${notif.title}`);
      console.log(`   Message: ${notif.message}`);
      console.log(`   Type: ${notif.type}`);
      console.log(`   Read: ${notif.read}`);
      console.log(`   Created: ${notif.created_at}`);
      console.log('');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkNotifications();
