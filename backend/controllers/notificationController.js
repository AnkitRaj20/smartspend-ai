const { query } = require('../config/database');

/**
 * Get user's notification preferences
 */
const getNotificationPreferences = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT 
        email_verified, budget_alerts, weekly_summary, monthly_recap,
        group_updates, marketing_emails, payment_receipts
       FROM notification_preferences 
       WHERE user_id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            // Create default preferences if not exist
            await query(
                `INSERT INTO notification_preferences (user_id) VALUES ($1)`,
                [userId]
            );

            return res.json({
                success: true,
                preferences: {
                    email_verified: false,
                    budget_alerts: true,
                    weekly_summary: true,
                    monthly_recap: true,
                    group_updates: true,
                    marketing_emails: false,
                    payment_receipts: true,
                },
            });
        }

        res.json({
            success: true,
            preferences: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user's notification preferences
 */
const updateNotificationPreferences = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const {
            budget_alerts,
            weekly_summary,
            monthly_recap,
            group_updates,
            marketing_emails,
            payment_receipts,
        } = req.body;

        const result = await query(
            `UPDATE notification_preferences 
       SET budget_alerts = COALESCE($1, budget_alerts),
           weekly_summary = COALESCE($2, weekly_summary),
           monthly_recap = COALESCE($3, monthly_recap),
           group_updates = COALESCE($4, group_updates),
           marketing_emails = COALESCE($5, marketing_emails),
           payment_receipts = COALESCE($6, payment_receipts),
           updated_at = NOW()
       WHERE user_id = $7
       RETURNING *`,
            [
                budget_alerts,
                weekly_summary,
                monthly_recap,
                group_updates,
                marketing_emails,
                payment_receipts,
                userId,
            ]
        );

        res.json({
            success: true,
            message: 'Notification preferences updated successfully',
            preferences: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotificationPreferences,
    updateNotificationPreferences,
};
