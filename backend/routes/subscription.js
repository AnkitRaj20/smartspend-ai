const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
    createCheckoutSession,
    createPortalSession,
    getCurrentSubscription,
    getBillingHistory,
    cancelSubscription,
    handleWebhook,
} = require('../controllers/subscriptionController');

/**
 * @route   POST /api/subscription/create
 * @desc    Create Razorpay subscription
 * @access  Private
 */
router.post('/create', authenticate, createSubscription);

/**
 * @route   GET /api/subscription/current
 * @desc    Get current user's subscription details
 * @access  Private
 */
router.get('/current', authenticate, getCurrentSubscription);

/**
 * @route   GET /api/subscription/billing-history
 * @desc    Get user's billing history (invoices)
 * @access  Private
 */
router.get('/billing-history', authenticate, getBillingHistory);

/**
 * @route   POST /api/subscription/cancel
 * @desc    Cancel subscription (at period end)
 * @access  Private
 */
router.post('/cancel', authenticate, cancelSubscription);

module.exports = router;
