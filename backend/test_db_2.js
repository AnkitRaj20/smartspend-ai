require('dotenv').config();
const { query } = require('./config/database');
async function run() {
  const result = await query(`
    SELECT e.*
    FROM expenses e
    WHERE receipt_details IS NOT NULL
    ORDER BY e.created_at DESC LIMIT 1
  `);
  console.log("DB Expense:", result.rows[0]);
  process.exit(0);
}
run();
