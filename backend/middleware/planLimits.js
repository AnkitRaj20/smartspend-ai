const { query } = require('../config/database');
const { getPlan, getFeatureLimit } = require('../config/razorpay');

/**
 * Middleware to check if user has access to a feature based on their subscription plan
 * Usage: app.use('/api/resource', checkFeatureAccess('featureName'))
 */
const checkFeatureAccess = (feature) => {
    return async (req, res, next) => {
        try {
            const userId = req.user.id;

            // Get user's subscription
            const result = await query(
                `SELECT plan, status FROM subscriptions 
         WHERE user_id = $1 AND status IN ('active', 'trialing')
         ORDER BY created_at DESC LIMIT 1`,
                [userId]
            );

            const plan = result.rows.length > 0 ? result.rows[0].plan : 'free';
            const planConfig = getPlan(plan);

            // Check if feature is available in plan
            if (!planConfig.features[feature]) {
                return res.status(402).json({
                    success: false,
                    message: 'This feature is not available in your current plan',
                    requiredPlan: getRequiredPlanForFeature(feature),
                    currentPlan: plan,
                });
            }

            // Attach plan to request for further use
            req.userPlan = plan;
            req.planFeatures = planConfig.features;

            next();
        } catch (error) {
            console.error('Error checking feature access:', error);
            res.status(500).json({
                success: false,
                message: 'Error verifying plan access',
            });
        }
    };
};

/**
 * Middleware to check if user has reached a resource limit
 * Usage: app.use('/api/expenses', checkResourceLimit('expenses'))
 */
const checkResourceLimit = (resource) => {
    return async (req, res, next) => {
        try {
            const userId = req.user.id;

            // Get user's subscription
            const subResult = await query(
                `SELECT plan FROM subscriptions 
         WHERE user_id = $1 AND status IN ('active', 'trialing')
         ORDER BY created_at DESC LIMIT 1`,
                [userId]
            );

            const plan = subResult.rows.length > 0 ? subResult.rows[0].plan : 'free';
            const limit = getFeatureLimit(plan, `max${capitalizeFirst(resource)}`);

            // If unlimited, skip check
            if (limit === Infinity) {
                req.userPlan = plan;
                return next();
            }

            // Get current count of resource
            let countQuery;
            switch (resource) {
                case 'expenses':
                    countQuery = 'SELECT COUNT(*) as count FROM expenses WHERE user_id = $1';
                    break;
                case 'bankAccounts':
                    countQuery = 'SELECT COUNT(*) as count FROM bank_accounts WHERE user_id = $1';
                    break;
                case 'groups':
                    countQuery = 'SELECT COUNT(*) as count FROM groups WHERE created_by = $1';
                    break;
                default:
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid resource type',
                    });
            }

            const countResult = await query(countQuery, [userId]);
            const currentCount = parseInt(countResult.rows[0].count);

            if (currentCount >= limit) {
                return res.status(402).json({
                    success: false,
                    message: `You have reached the limit of ${limit} ${resource} for your ${plan} plan`,
                    currentPlan: plan,
                    currentCount,
                    limit,
                    upgradeRequired: true,
                });
            }

            req.userPlan = plan;
            req.resourceCount = currentCount;
            req.resourceLimit = limit;

            next();
        } catch (error) {
            console.error('Error checking resource limit:', error);
            res.status(500).json({
                success: false,
                message: 'Error verifying plan limits',
            });
        }
    };
};

/**
 * Helper function to determine which plan is required for a feature
 */
function getRequiredPlanForFeature(feature) {
    const { PLANS } = require('../config/razorpay');

    for (const [planId, planConfig] of Object.entries(PLANS)) {
        if (planConfig.features[feature]) {
            return planId;
        }
    }

    return 'premium'; // Default to highest plan if not found
}

/**
 * Helper function to capitalize first letter
 */
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

module.exports = {
    checkFeatureAccess,
    checkResourceLimit,
};
