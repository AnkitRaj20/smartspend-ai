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

/**
 * Get user's in-app notifications
 */
const getNotifications = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const { unreadOnly = false } = req.query;

        let queryText = `
            SELECT id, type, title, message, data, read, created_at
            FROM notifications
            WHERE user_id = $1
        `;

        if (unreadOnly === 'true') {
            queryText += ' AND read = false';
        }

        queryText += ' ORDER BY created_at DESC LIMIT $2';

        const result = await query(queryText, [userId, limit]);

        // Get unread count
        const countResult = await query(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND read = false',
            [userId]
        );

        res.json({
            success: true,
            notifications: result.rows,
            unreadCount: parseInt(countResult.rows[0].count)
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark notification as read
 */
const markAsRead = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { notificationId } = req.params;

        await query(
            'UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2',
            [notificationId, userId]
        );

        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark all notifications as read
 */
const markAllAsRead = async (req, res, next) => {
    try {
        const userId = req.user.id;

        await query(
            'UPDATE notifications SET read = true WHERE user_id = $1 AND read = false',
            [userId]
        );

        res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a notification
 */
const deleteNotification = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { notificationId } = req.params;

        await query(
            'DELETE FROM notifications WHERE id = $1 AND user_id = $2',
            [notificationId, userId]
        );

        res.json({ success: true, message: 'Notification deleted' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotificationPreferences,
    updateNotificationPreferences,
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
};
