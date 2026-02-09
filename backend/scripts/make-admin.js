const { query } = require('../config/database');
require('dotenv').config();

async function makeAdmin() {
  const email = process.argv[2];

  if (!email) {
    console.error('Usage: node make-admin.js <user-email>');
    process.exit(1);
  }

  try {
    const result = await query(
      'UPDATE users SET is_admin = true WHERE email = $1 RETURNING id, email, is_admin',
      [email]
    );

    if (result.rows.length === 0) {
      console.error(`User with email ${email} not found`);
      process.exit(1);
    }

    console.log('✅ User promoted to admin:');
    console.log(result.rows[0]);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

makeAdmin();
