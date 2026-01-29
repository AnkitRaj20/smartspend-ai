const { query } = require("../config/database");
const { sendBudgetAlertEmail } = require("./emailService");

/**
 * Check budget limits and send alert emails
 */
async function checkAndSendBudgetAlert(
  userId,
  userEmail,
  userName,
  categoryId,
) {
  console.log(
    "----userId, userEmail, categoryId",
    userId,
    userEmail,
    categoryId,
  );
  try {
    // Get current month expenses for this category
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const expenseResult = await query(
      `SELECT COALESCE(SUM(amount), 0) as total_spent
       FROM expenses
       WHERE user_id = $1 
         AND date >= $2 
         AND date <= $3
         AND (type = 'expense' OR type IS NULL)`,
      [
        userId,
        startOfMonth.toISOString().split("T")[0],
        endOfMonth.toISOString().split("T")[0],
      ],
    );

    const totalSpent = parseFloat(expenseResult.rows[0].total_spent);

    console.log(
      `Total spent for category ${categoryId} in this month: ${totalSpent}`,
    );

    // Get budget limit for this category
    const budgetResult = await query(
      `SELECT *
       FROM budget_limits
       WHERE user_id = $1`,
      [userId],
    );

    console.log("budgetResult.rows[0]", budgetResult.rows[0]);

    console.log(
      `Budget limit for user id ${userId} for : ${JSON.stringify(budgetResult.rows[0])}`,
    );

    if (budgetResult.rows.length === 0) return; // No budget set

    const budgetLimit = parseFloat(budgetResult.rows[0].monthly_limit);
    const categoryName = budgetResult.rows[0].category_name;
    const percentage = (totalSpent / budgetLimit) * 100;
    const emailSentAt80 = budgetResult.rows[0].sent_after_80_percent;
    const emailSentAt100 = budgetResult.rows[0].sent_after_100_percent;

    console.log(`Percentage: ${percentage}`);

    // Check notification preferences
    // const prefsResult = await query(
    //   "SELECT budget_alerts, email_verified FROM notification_preferences WHERE user_id = $1",
    //   [userId],
    // );

    // if (
    //   prefsResult.rows.length === 0 ||
    //   !prefsResult.rows[0].budget_alerts ||
    //   !prefsResult.rows[0].email_verified
    // ) {
    //   return; // Alerts disabled or email not verified
    // }

    // Send alert at 80% and 100%
    if (percentage >= 100 && emailSentAt100 === false) {
      // 100% alert
      await sendBudgetAlertEmail(
        userEmail,
        "user",
        100,
        totalSpent,
        budgetLimit,
        "You have exceeded your budget limit",
      );
      console.log(
        `📧 Sent 100% budget alert to ${userEmail} for ${categoryName}`,
      );
      // Update to indicate email sent
      await query(
        `UPDATE budget_limits
            SET sent_after_100_percent = true
            WHERE user_id = $1`,
        [userId],
      );
    } else if (
      percentage >= 80 &&
      emailSentAt80 === false &&
      emailSentAt100 === false
    ) {
      // 80% alert (with 5% buffer)
      await sendBudgetAlertEmail(
        userEmail,
        "user",
        Math.round(percentage),
        totalSpent,
        budgetLimit,
        "You’re getting close to your budget limit",
      );
      console.log(`📧 Sent 80% budget alert to ${userEmail} `);
      // Update to indicate email sent
      await query(
        `UPDATE budget_limits
            SET sent_after_80_percent = true
            WHERE user_id = $1`,
        [userId],
      );
    }
  } catch (error) {
    console.error("Error in checkAndSendBudgetAlert:", error);
    // Don't throw - this is async and shouldn't fail the expense creation
  }
}

module.exports = checkAndSendBudgetAlert;
