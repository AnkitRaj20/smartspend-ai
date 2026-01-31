const { query } = require("../config/database");
const { sendBudgetAlertEmail } = require("./emailService");
const { createBudgetAlertNotification } = require("./notificationService");

async function checkAndSendBudgetAlert(userId, userEmail, userName, categoryId) {
  console.log("----userId, userEmail, categoryId", userId, userEmail, categoryId);
  try {
    // For India-only users: Calculate month boundaries in IST (UTC+5:30)
    const now = new Date();

    // Convert to IST by adding 5 hours and 30 minutes
    const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
    const istDate = new Date(now.getTime() + istOffset);

    // Get year and month in IST
    const year = istDate.getUTCFullYear();
    const month = istDate.getUTCMonth(); // Now this is the IST month

    // Format dates as YYYY-MM-DD strings for DATE column comparison
    const startOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const endOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const expenseResult = await query(
      `SELECT COALESCE(SUM(amount), 0) as total_spent
       FROM expenses
       WHERE user_id = $1 
         AND date >= $2 
         AND date <= $3
         AND (type = 'expense' OR type IS NULL)`,
      [userId, startOfMonth, endOfMonth]
    );

    const totalSpent = parseFloat(expenseResult.rows[0].total_spent);
    console.log(`Total spent for category ${categoryId} in this month: ${totalSpent}`);

    const budgetResult = await query(`SELECT * FROM budget_limits WHERE user_id = $1`, [userId]);
    console.log("budgetResult.rows[0]", budgetResult.rows[0]);

    if (budgetResult.rows.length === 0) return;

    const budgetLimit = parseFloat(budgetResult.rows[0].monthly_limit);
    const categoryName = budgetResult.rows[0].category_name;
    const percentage = (totalSpent / budgetLimit) * 100;
    const emailSentAt80 = budgetResult.rows[0].sent_after_80_percent;
    const emailSentAt100 = budgetResult.rows[0].sent_after_100_percent;

    console.log(`Percentage: ${percentage}`);

    if (percentage >= 100 && emailSentAt100 === false) {
      await sendBudgetAlertEmail(userEmail, "user", 100, totalSpent, budgetLimit, "You have exceeded your budget limit");
      await createBudgetAlertNotification(userId, 100, totalSpent, budgetLimit);
      console.log(`📧 Sent 100% budget alert to ${userEmail} for ${categoryName}`);
      await query(`UPDATE budget_limits SET sent_after_100_percent = true WHERE user_id = $1`, [userId]);
    } else if (percentage >= 80 && emailSentAt80 === false && emailSentAt100 === false) {
      await sendBudgetAlertEmail(userEmail, "user", Math.round(percentage), totalSpent, budgetLimit, "You're getting close to your budget limit");
      await createBudgetAlertNotification(userId, Math.round(percentage), totalSpent, budgetLimit);
      console.log(`📧 Sent 80% budget alert to ${userEmail}`);
      await query(`UPDATE budget_limits SET sent_after_80_percent = true WHERE user_id = $1`, [userId]);
    }
  } catch (error) {
    console.error("Error in checkAndSendBudgetAlert:", error);
  }
}

module.exports = checkAndSendBudgetAlert;
