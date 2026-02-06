const { query } = require("../config/database");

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
      [userId],
    );

    if (result.rows.length === 0) {
      // Create default preferences if not exist
      await query(
        `INSERT INTO notification_preferences (user_id) VALUES ($1)`,
        [userId],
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
      ],
    );

    res.json({
      success: true,
      message: "Notification preferences updated successfully",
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

    if (unreadOnly === "true") {
      queryText += " AND read = false";
    }

    queryText += " ORDER BY created_at DESC LIMIT $2";

    const result = await query(queryText, [userId, limit]);

    // Get unread count
    const countResult = await query(
      "SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND read = false",
      [userId],
    );

    res.json({
      success: true,
      notifications: result.rows,
      unreadCount: parseInt(countResult.rows[0].count),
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
      "UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2",
      [notificationId, userId],
    );

    res.json({ success: true, message: "Notification marked as read" });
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
      "UPDATE notifications SET read = true WHERE user_id = $1 AND read = false",
      [userId],
    );

    res.json({ success: true, message: "All notifications marked as read" });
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

    await query("DELETE FROM notifications WHERE id = $1 AND user_id = $2", [
      notificationId,
      userId,
    ]);

    res.json({ success: true, message: "Notification deleted" });
  } catch (error) {
    next(error);
  }
};

const webpush = require("web-push");

// Initialize web-push with VAPID keys
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_MAILTO || "mailto:ankitdrapcode@sgmail.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
  );
}

/**
 * Subscribe to push notifications
 */
const subscribeToPush = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const subscription = req.body;

    console.log(`🔔 New push subscription request from user: ${userId}`);

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      console.error("❌ Invalid subscription object received");
      return res.status(400).json({
        success: false,
        message: "Invalid subscription object",
      });
    }

    // Upsert subscription (avoid duplicates)
    await query(
      `INSERT INTO push_subscriptions (user_id, endpoint, keys)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, endpoint) 
       DO UPDATE SET keys = $3, created_at = NOW()`,
      [userId, subscription.endpoint, JSON.stringify(subscription.keys)],
    );

    console.log(`✅ Push subscription saved for user ${userId}`);

    res
      .status(201)
      .json({ success: true, message: "Subscribed to push notifications" });
  } catch (error) {
    console.error("❌ Error in subscribeToPush:", error);
    next(error);
  }
};

/**
 * Send push notification to user (Internal helper)
 */
const sendPushNotification = async (userId, payload) => {
  try {
    console.log("📤 Sending push notification to user:", userId);
    
    const result = await query(
      "SELECT endpoint, keys FROM push_subscriptions WHERE user_id = $1",
      [userId],
    );

    const subscriptions = result.rows;
    console.log(`📱 Found ${subscriptions.length} device(s) for user ${userId}`);
    
    if (subscriptions.length === 0) {
      console.log("⚠️ No push subscriptions found for user", userId);
      return false; // Return false to indicate no subscriptions
    }

    const notificationPayload = JSON.stringify({
      title: payload.title || "Notification",
      body: payload.body || payload.message || "",
      icon: payload.icon || "/favicon.png",
      url: payload.url || "/",
      data: payload.data || {},
      tag: payload.tag || "default",
    });

    // Send to all subscriptions in parallel
    const promises = subscriptions.map(async (sub, index) => {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: typeof sub.keys === 'string' ? JSON.parse(sub.keys) : sub.keys,
      };

      try {
        await webpush.sendNotification(pushSubscription, notificationPayload);
        console.log(`✅ Push sent to device ${index + 1}/${subscriptions.length}`);
        return true;
      } catch (error) {
        console.error(`❌ Failed to send to device ${index + 1}:`, error.message);
        // If subscription is invalid (410 or 404), delete it
        if (error.statusCode === 410 || error.statusCode === 404) {
          console.log(`🗑️ Removing invalid subscription: ${sub.endpoint.substring(0, 50)}...`);
          await query("DELETE FROM push_subscriptions WHERE endpoint = $1", [
            sub.endpoint,
          ]);
        }
        return false;
      }
    });

    const results = await Promise.all(promises);
    const successCount = results.filter(r => r).length;
    
    console.log(`✅ Push notification processing complete for user ${userId} (${successCount}/${subscriptions.length} sent)`);
    return successCount > 0; // Return true if at least one notification was sent
  } catch (error) {
    console.error("❌ Failed to process push notifications:", error);
    return false;
  }
};

module.exports = {
  getNotificationPreferences,
  updateNotificationPreferences,
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  subscribeToPush,
  sendPushNotification,
};
