const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth");
const {
  getNotificationPreferences,
  updateNotificationPreferences,
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  subscribeToPush,
} = require("../controllers/notificationController");

/**
 * @route   GET /api/notifications/preferences
 * @desc    Get user's notification preferences
 * @access  Private
 */
router.get("/preferences", authenticate, getNotificationPreferences);

/**
 * @route   PUT /api/notifications/preferences
 * @desc    Update user's notification preferences
 * @access  Private
 */
router.put("/preferences", authenticate, updateNotificationPreferences);

/**
 * @route   GET /api/notifications
 * @desc    Get user's in-app notifications
 * @access  Private
 */
router.get("/", authenticate, getNotifications);

/**
 * @route   PUT /api/notifications/:notificationId/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.put("/:notificationId/read", authenticate, markAsRead);

/**
 * @route   PUT /api/notifications/read-all
 * @desc    Mark all notifications as read
 * @access  Private
 */
router.put("/read-all", authenticate, markAllAsRead);

/**
 * @route   DELETE /api/notifications/:notificationId
 * @desc    Delete a notification
 * @access  Private
 */
router.delete("/:notificationId", authenticate, deleteNotification);

/**
 * @route   POST /api/notifications/subscribe
 * @desc    Subscribe to push notifications
 * @access  Private
 */
router.post("/subscribe", authenticate, subscribeToPush);

module.exports = router;
