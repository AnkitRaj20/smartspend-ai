require('dotenv').config();
const { query } = require('./config/database');
async function run() {
  const result = await query("SELECT id, description, receipt_details FROM expenses WHERE receipt_details IS NOT NULL ORDER BY created_at DESC LIMIT 5");
  console.log("DB Rows:", result.rows);
  process.exit(0);
}
run();
