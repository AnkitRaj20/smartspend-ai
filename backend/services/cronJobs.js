const cron = require("node-cron");
const { query } = require("../config/database");
const { sendWeeklySummaryEmail } = require("./emailService");
const { cleanupExpiredTokens } = require("./tokenService");

/**
 * Initialize and start all cron jobs
 * Current Schedule: Every Hour
 * Pros: Processes throughout the day, users see expenses promptly
 * Cons: 24 executions per day (minimal resource usage)
 * Alternative Schedules
 * If you want to adjust the frequency, edit
 * cronJobs.js
 */

// Every 6 hours (4 times per day)
// cron.schedule('0 */6 * * *', async () => { ... });
// Daily at midnight
// cron.schedule('0 0 * * *', async () => { ... });
// Every 30 minutes
// cron.schedule('*/30 * * * *', async () => { ... });
// Every 15 minutes (more aggressive)
// cron.schedule('*/15 * * * *', async () => { ... });

const initializeCronJobs = () => {
  console.log("📅 Initializing cron jobs...");

  // Process recurring expenses - runs every hour
  cron.schedule("0 * * * *", async () => {
    try {
      const timestamp = new Date().toISOString();
      console.log(
        `\n⏰ [${timestamp}] Running recurring expenses processor...`,
      );

      const result = await query(
        "SELECT process_recurring_expenses() as count",
      );
      const count = result.rows[0].count;

      if (count > 0) {
        console.log(
          `✅ [${timestamp}] Processed ${count} recurring expense(s)`,
        );
      } else {
        console.log(
          `ℹ️  [${timestamp}] No recurring expenses due for processing`,
        );
      }
    } catch (error) {
      console.error(
        `❌ [${new Date().toISOString()}] Error processing recurring expenses:`,
        error.message,
      );
    }
  });

  // Send weekly summary emails - runs every Monday at 9 AM
  // cron.schedule('0 9 * * 1', async () => {
  //     try {
  //         const timestamp = new Date().toISOString();
  //         console.log(`\n📊 [${timestamp}] Sending weekly summary emails...`);

  //         // Get all users who have weekly summary enabled
  //         const usersResult = await query(
  //             `SELECT u.id, u.email, u.full_name
  //              FROM users u
  //              JOIN notification_preferences np ON np.user_id = u.id
  //              WHERE np.weekly_summary = true AND np.email_verified = true`
  //         );

  //         let sentCount = 0;

  //         for (const user of usersResult.rows) {
  //             try {
  //                 // Get last week's expenses
  //                 const lastWeek = new Date();
  //                 lastWeek.setDate(lastWeek.getDate() - 7);

  //                 const expensesResult = await query(
  //                     `SELECT
  //                         COUNT(*) as expense_count,
  //                         COALESCE(SUM(amount), 0) as total_spent,
  //                         category_id
  //                      FROM expenses
  //                      WHERE user_id = $1 AND date >= $2
  //                      GROUP BY category_id
  //                      ORDER BY SUM(amount) DESC
  //                      LIMIT 1`,
  //                     [user.id, lastWeek.toISOString().split('T')[0]]
  //                 );

  //                 if (expensesResult.rows.length === 0) continue; // No expenses

  //                 const data = expensesResult.rows[0];

  //                 // Get category name
  //                 let topCategory = 'General';
  //                 if (data.category_id) {
  //                     const catResult = await query(
  //                         'SELECT name FROM categories WHERE id = $1',
  //                         [data.category_id]
  //                     );
  //                     if (catResult.rows.length > 0) {
  //                         topCategory = catResult.rows[0].name;
  //                     }
  //                 }

  //                 // Get previous week's total for comparison
  //                 const prevWeek = new Date(lastWeek);
  //                 prevWeek.setDate(prevWeek.getDate() - 7);

  //                 const prevResult = await query(
  //                     `SELECT COALESCE(SUM(amount), 0) as prev_total
  //                      FROM expenses
  //                      WHERE user_id = $1 AND date >= $2 AND date < $3`,
  //                     [user.id, prevWeek.toISOString().split('T')[0], lastWeek.toISOString().split('T')[0]]
  //                 );

  //                 const prevTotal = parseFloat(prevResult.rows[0].prev_total);
  //                 const totalSpent = parseFloat(data.total_spent);
  //                 const comparisonPercentage = prevTotal > 0 ? ((totalSpent - prevTotal) / prevTotal) * 100 : 0;

  //                 await sendWeeklySummaryEmail(user.email, user.full_name, {
  //                     totalSpent,
  //                     expenseCount: parseInt(data.expense_count),
  //                     topCategory,
  //                     topCategoryAmount: totalSpent,
  //                     comparisonPercentage: Math.round(comparisonPercentage),
  //                 });

  //                 sentCount++;
  //             } catch (error) {
  //                 console.error(`Failed to send weekly summary to ${user.email}:`, error.message);
  //             }
  //         }

  //         console.log(`✅ [${timestamp}] Sent ${sentCount} weekly summary email(s)`);
  //     } catch (error) {
  //         console.error(`❌ [${new Date().toISOString()}] Error sending weekly summaries:`, error.message);
  //     }
  // });

  // Cleanup expired tokens - runs every 6 hours
  cron.schedule("0 */6 * * *", async () => {
    try {
      const timestamp = new Date().toISOString();
      console.log(`\n🧹 [${timestamp}] Running token cleanup...`);

      const count = await cleanupExpiredTokens();

      if (count > 0) {
        console.log(`✅ [${timestamp}] Cleaned up ${count} expired/revoked token(s)`);
      } else {
        console.log(`ℹ️  [${timestamp}] No tokens to cleanup`);
      }
    } catch (error) {
      console.error(
        `❌ [${new Date().toISOString()}] Error cleaning up tokens:`,
        error.message,
      );
    }
  });

  // Monthly budget reset - runs at 2 AM IST on 1st of each month
  // Using timezone option for clarity and maintainability
  cron.schedule("0 2 1 * *", async () => {
    const timestamp = new Date().toISOString();
    console.log(`\n🔄 [${timestamp}] Resetting monthly budget alert flags...`);
    try {
      const result = await query(`
      UPDATE budget_limits
      SET 
        sent_after_80_percent = FALSE,
        sent_after_100_percent = FALSE
    `);

      console.log(
        `✅ [${timestamp}] Reset completed for ${result.rowCount} user(s)`,
      );
    } catch (error) {
      console.error(
        `❌ [${new Date().toISOString()}] Failed to reset budget alert flags:`,
        error.message,
      );
    }
  }, {
    timezone: "Asia/Kolkata"
  });

  console.log("✅ Cron jobs initialized successfully");
  console.log("   - Recurring expenses: Every hour (0 * * * *)");
  console.log("   - Token cleanup: Every 6 hours (0 */6 * * *)");
  //   console.log("   - Weekly summaries: Every Monday at 9 AM (0 9 * * 1)");
  console.log("   - Monthly budget reset: 1st of month at 2 AM IST (0 2 1 * *) [Asia/Kolkata]");
};

/**
 * Stop all cron jobs gracefully
 */
const stopCronJobs = () => {
  console.log("🛑 Stopping cron jobs...");
  cron.getTasks().forEach((task) => task.stop());
  console.log("✅ All cron jobs stopped");
};

module.exports = {
  initializeCronJobs,
  stopCronJobs,
};
