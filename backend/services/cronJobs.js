const cron = require('node-cron');
const { query } = require('../config/database');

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
    console.log('📅 Initializing cron jobs...');

    // Process recurring expenses - runs every hour
    cron.schedule('0 * * * *', async () => {
        try {
            const timestamp = new Date().toISOString();
            console.log(`\n⏰ [${timestamp}] Running recurring expenses processor...`);

            const result = await query('SELECT process_recurring_expenses() as count');
            const count = result.rows[0].count;

            if (count > 0) {
                console.log(`✅ [${timestamp}] Processed ${count} recurring expense(s)`);
            } else {
                console.log(`ℹ️  [${timestamp}] No recurring expenses due for processing`);
            }
        } catch (error) {
            console.error(`❌ [${new Date().toISOString()}] Error processing recurring expenses:`, error.message);
        }
    });

    console.log('✅ Cron jobs initialized successfully');
    console.log('   - Recurring expenses: Every hour (0 * * * *)');
};

/**
 * Stop all cron jobs gracefully
 */
const stopCronJobs = () => {
    console.log('🛑 Stopping cron jobs...');
    cron.getTasks().forEach(task => task.stop());
    console.log('✅ All cron jobs stopped');
};

module.exports = {
    initializeCronJobs,
    stopCronJobs
};
