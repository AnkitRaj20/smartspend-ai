const { query } = require('../config/database');
const { razorpay, PLANS, getPlan } = require('../config/razorpay');
const crypto = require('crypto');

/**
 * Create Razorpay Subscription
 */
const createSubscription = async (req, res) => {
    try {
        const { plan } = req.body;
        const userId = req.user.id;
        const userEmail = req.user.email;

        // Validate plan
        if (!PLANS[plan] || plan === 'free') {
            return res.status(400).json({
                success: false,
                message: 'Invalid plan selected',
            });
        }

        const planConfig = PLANS[plan];

        // Check if user already has Razorpay customer ID
        let customerId;
        const subResult = await query(
            'SELECT razorpay_customer_id FROM subscriptions WHERE user_id = $1 LIMIT 1',
            [userId]
        );

        if (subResult.rows.length > 0 && subResult.rows[0].razorpay_customer_id) {
            customerId = subResult.rows[0].razorpay_customer_id;
        } else {
            // Create new Razorpay customer
            const customer = await razorpay.customers.create({
                name: req.user.full_name || 'User',
                email: userEmail,
                notes: {
                    userId: userId,
                },
            });
            customerId = customer.id;
        }

        // Create Razorpay Subscription
        const subscription = await razorpay.subscriptions.create({
            plan_id: planConfig.planId,
            customer_notify: 1,
            quantity: 1,
            total_count: 12, // 12 months
            notes: {
                userId: userId,
                plan: plan,
            },
        });

        res.json({
            success: true,
            subscriptionId: subscription.id,
            customerId: customerId,
        });
    } catch (error) {
        console.error('Error creating subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create subscription'
        });
    }
};

/**
 * Get current user's subscription
 */
const getCurrentSubscription = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT 
        id, plan, status, current_period_start, current_period_end,
        trial_start, trial_end, cancel_at_period_end, canceled_at,
        razorpay_subscription_id as subscription_id
       FROM subscriptions 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.json({
                success: true,
                subscription: {
                    plan: 'free',
                    status: 'active',
                    features: PLANS.free.features,
                },
            });
        }

        const subscription = result.rows[0];
        const planConfig = getPlan(subscription.plan);

        res.json({
            success: true,
            subscription: {
                ...subscription,
                features: planConfig.features,
                planName: planConfig.name,
                price: planConfig.price,
            },
        });
    } catch (error) {
        console.error('Error getting subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get subscription'
        });
    }
};

/**
 * Get billing history (invoices)
 */
const getBillingHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT 
        id, amount_paid, currency, status, invoice_pdf, 
        hosted_invoice_url, paid_at, period_start, period_end
       FROM invoices 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
            [userId]
        );

        res.json({
            success: true,
            invoices: result.rows,
        });
    } catch (error) {
        console.error('Error getting billing history:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get billing history'
        });
    }
};

/**
 * Cancel subscription
 */
const cancelSubscription = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get user's subscription
        const result = await query(
            'SELECT razorpay_subscription_id FROM subscriptions WHERE user_id = $1 AND status = $2',
            [userId, 'active']
        );

        if (result.rows.length === 0 || !result.rows[0].razorpay_subscription_id) {
            return res.status(404).json({
                success: false,
                message: 'No active subscription found',
            });
        }

        const subscriptionId = result.rows[0].razorpay_subscription_id;

        // Cancel Razorpay subscription
        await razorpay.subscriptions.cancel(subscriptionId);

        // Update database
        await query(
            'UPDATE subscriptions SET status = $1, canceled_at = NOW(), updated_at = NOW() WHERE razorpay_subscription_id = $2',
            ['canceled', subscriptionId]
        );

        res.json({
            success: true,
            message: 'Subscription canceled successfully',
        });
    } catch (error) {
        console.error('Error canceling subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel subscription'
        });
    }
};

/**
 * Razorpay Webhook Handler
 */
const handleWebhook = async (req, res) => {
    try {
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
        
        if (!webhookSecret) {
            console.error('Webhook secret not configured');
            return res.status(500).json({ error: 'Server configuration error' });
        }
        
        const signature = req.headers['x-razorpay-signature'];
        
        if (!signature) {
            return res.status(400).json({ error: 'Missing signature' });
        }

        // Verify webhook signature
        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(JSON.stringify(req.body))
            .digest('hex');

        if (signature !== expectedSignature) {
            console.error('Invalid webhook signature');
            return res.status(400).json({ error: 'Invalid signature' });
        }

        const event = req.body.event;
        const payload = req.body.payload;

        // Handle different event types
        switch (event) {
            case 'subscription.activated':
                await handleSubscriptionActivated(payload.subscription.entity);
                break;

            case 'subscription.charged':
                await handleSubscriptionCharged(payload.payment.entity, payload.subscription.entity);
                break;

            case 'subscription.cancelled':
                await handleSubscriptionCancelled(payload.subscription.entity);
                break;

            default:
                console.log(`Unhandled event type: ${event}`);
        }

        res.json({ status: 'ok' });
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};

/**
 * Handle subscription activated
 */
async function handleSubscriptionActivated(subscription) {
    const userId = subscription.notes.userId;
    const plan = subscription.notes.plan;
    const customerId = subscription.customer_id;

    await query(
        `INSERT INTO subscriptions 
      (user_id, razorpay_customer_id, razorpay_subscription_id, plan, status, 
       current_period_start, current_period_end)
     VALUES ($1, $2, $3, $4, $5, to_timestamp($6), to_timestamp($7))
     ON CONFLICT (razorpay_subscription_id) 
     DO UPDATE SET 
       status = EXCLUDED.status,
       updated_at = NOW()`,
        [
            userId,
            customerId,
            subscription.id,
            plan,
            subscription.status,
            subscription.start_at,
            subscription.end_at,
        ]
    );

    console.log(`✅ Subscription activated for user ${userId}: ${plan}`);
}

/**
 * Handle subscription charged
 */
async function handleSubscriptionCharged(payment, subscription) {
    const userId = subscription.notes.userId;

    // Get subscription from database
    const subResult = await query(
        'SELECT id FROM subscriptions WHERE razorpay_subscription_id = $1',
        [subscription.id]
    );

    if (subResult.rows.length === 0) return;

    // Save payment as invoice
    await query(
        `INSERT INTO invoices 
      (user_id, subscription_id, razorpay_invoice_id, amount_paid, 
       currency, status, paid_at)
     VALUES ($1, $2, $3, $4, $5, $6, to_timestamp($7))
     ON CONFLICT (razorpay_invoice_id) DO NOTHING`,
        [
            userId,
            subResult.rows[0].id,
            payment.id,
            payment.amount,
            payment.currency,
            'paid',
            payment.created_at,
        ]
    );

    console.log(`✅ Payment recorded: ${payment.id}`);
}

/**
 * Handle subscription cancelled
 */
async function handleSubscriptionCancelled(subscription) {
    await query(
        `UPDATE subscriptions 
     SET status = 'canceled', canceled_at = NOW(), updated_at = NOW()
     WHERE razorpay_subscription_id = $1`,
        [subscription.id]
    );

    console.log(`✅ Subscription cancelled: ${subscription.id}`);
}

module.exports = {
    createSubscription,
    getCurrentSubscription,
    getBillingHistory,
    cancelSubscription,
    handleWebhook,
};
