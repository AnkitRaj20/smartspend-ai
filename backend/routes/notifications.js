const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
    getNotificationPreferences,
    updateNotificationPreferences,
} = require('../controllers/notificationController');

/**
 * @route   GET /api/notifications/preferences
 * @desc    Get user's notification preferences
 * @access  Private
 */
router.get('/preferences', authenticate, getNotificationPreferences);

/**
 * @route   PUT /api/notifications/preferences
 * @desc    Update user's notification preferences
 * @access  Private
 */
router.put('/preferences', authenticate, updateNotificationPreferences);

module.exports = router;
