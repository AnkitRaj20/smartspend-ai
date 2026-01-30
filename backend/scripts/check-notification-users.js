const { query } = require('../config/database');

async function checkNotificationUsers() {
  try {
    console.log('Checking notification users...\n');
    
    const result = await query(`
      SELECT n.*, u.email, u.full_name 
      FROM notifications n
      LEFT JOIN users u ON u.id = n.user_id
      ORDER BY n.created_at DESC 
      LIMIT 10
    `);
    
    console.log(`Found ${result.rows.length} notifications:\n`);
    
    result.rows.forEach((notif, index) => {
      console.log(`${index + 1}. ${notif.title}`);
      console.log(`   User: ${notif.full_name} (${notif.email})`);
      console.log(`   User ID: ${notif.user_id}`);
      console.log(`   Message: ${notif.message}`);
      console.log(`   Read: ${notif.read}`);
      console.log('');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkNotificationUsers();
