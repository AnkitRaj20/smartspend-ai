require('dotenv').config();
const { query } = require('./config/database');
async function run() {
  const result = await query(`
    SELECT id, amount, description, group_expense_id, receipt_details 
    FROM expenses 
    WHERE amount = 652050 
    ORDER BY created_at DESC
  `);
  console.log("Rows:", JSON.stringify(result.rows, null, 2));
  process.exit(0);
}
run();
