const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { sendPushNotification } = require('../controllers/notificationController');

/**
 * @route   POST /api/notifications/test-push
 * @desc    Send a test push notification to current user
 * @access  Private
 */
router.post('/test-push', authenticate, async (req, res, next) => {
  try {
    console.log('🧪 Test push notification requested by user:', req.user.id);
    
    await sendPushNotification(req.user.id, {
      title: '🧪 Test Notification',
      body: 'If you see this, push notifications are working!',
      url: '/',
      data: { test: true }
    });

    res.json({
      success: true,
      message: 'Test notification sent! Check your devices.'
    });
  } catch (error) {
    console.error('❌ Test push failed:', error);
    next(error);
  }
});

module.exports = router;
