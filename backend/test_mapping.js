const { query } = require('./config/database');
async function run() {
  const result = await query(`
    SELECT e.id, e.amount, e.description, e.receipt_details 
    FROM expenses e
    WHERE e.amount = 652050
  `);
  console.log("DB Rows:", JSON.stringify(result.rows, null, 2));

  // Now simulate the getExpenses logic
  const expenses = result.rows.map((row) => ({
      id: row.id,
      amount: parseFloat(row.amount),
      description: row.description,
      receipt_details: row.receipt_details,
  }));
  console.log("Mapped Expenses:", JSON.stringify(expenses, null, 2));
  process.exit(0);
}
run();
