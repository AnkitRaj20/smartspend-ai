/**
 * Check budget limits and send alert emails
 */
async function checkAndSendBudgetAlert(userId, userEmail, userName, categoryId) {
    try {
        // Get current month expenses for this category
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        const expenseResult = await query(
            `SELECT COALESCE(SUM(amount), 0) as total_spent
       FROM expenses
       WHERE user_id = $1 
         AND category_id = $2
         AND date >= $3 
         AND date <= $4`,
            [userId, categoryId, startOfMonth.toISOString().split('T')[0], endOfMonth.toISOString().split('T')[0]]
        );

        const totalSpent = parseFloat(expenseResult.rows[0].total_spent);

        // Get budget limit for this category
        const budgetResult = await query(
            `SELECT bl.limit_amount, c.name as category_name
       FROM budget_limits bl
       JOIN categories c ON c.id = bl.category_id
       WHERE bl.user_id = $1 AND bl.category_id = $2`,
            [userId, categoryId]
        );

        if (budgetResult.rows.length === 0) return; // No budget set

        const budgetLimit = parseFloat(budgetResult.rows[0].limit_amount);
        const categoryName = budgetResult.rows[0].category_name;
        const percentage = (totalSpent / budgetLimit) * 100;

        // Check notification preferences
        const prefsResult = await query(
            'SELECT budget_alerts, email_verified FROM notification_preferences WHERE user_id = $1',
            [userId]
        );

        if (prefsResult.rows.length === 0 || !prefsResult.rows[0].budget_alerts || !prefsResult.rows[0].email_verified) {
            return; // Alerts disabled or email not verified
        }

        // Send alert at 80% and 100%
        if (percentage >= 100 && percentage < 105) {
            // 100% alert (with 5% buffer to avoid multiple emails)
            await sendBudgetAlertEmail(userEmail, userName, categoryName, 100, totalSpent, budgetLimit);
            console.log(`📧 Sent 100% budget alert to ${userEmail} for ${categoryName}`);
        } else if (percentage >= 80 && percentage < 85) {
            // 80% alert (with 5% buffer)
            await sendBudgetAlertEmail(userEmail, userName, categoryName, Math.round(percentage), totalSpent, budgetLimit);
            console.log(`📧 Sent 80% budget alert to ${userEmail} for ${categoryName}`);
        }
    } catch (error) {
        console.error('Error in checkAndSendBudgetAlert:', error);
        // Don't throw - this is async and shouldn't fail the expense creation
    }
}

module.exports = checkAndSendBudgetAlert;
