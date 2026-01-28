// const Razorpay = require('razorpay');
// require('dotenv').config();

// // Initialize Razorpay with API keys
// const razorpay = new Razorpay({
//     key_id: process.env.RAZORPAY_KEY_ID,
//     key_secret: process.env.RAZORPAY_KEY_SECRET,
// });

// // Plan Configuration with Razorpay Plan IDs
// const PLANS = {
//     free: {
//         name: 'Free',
//         price: 0,
//         currency: 'INR',
//         planId: null, // No Razorpay plan for free tier
//         features: {
//             maxExpenses: 50,
//             maxBankAccounts: 2,
//             maxGroups: 1,
//             maxGroupMembers: 5,
//             exportData: false,
//             aiInsights: false,
//             prioritySupport: false,
//             recurringExpenses: true,
//             basicReports: true,
//         },
//     },
//     pro: {
//         name: 'Pro',
//         price: 299, // ₹299/month
//         currency: 'INR',
//         planId: process.env.RAZORPAY_PLAN_PRO,
//         features: {
//             maxExpenses: 1000,
//             maxBankAccounts: 10,
//             maxGroups: 5,
//             maxGroupMembers: 20,
//             exportData: true,
//             aiInsights: true,
//             prioritySupport: false,
//             recurringExpenses: true,
//             basicReports: true,
//             advancedReports: true,
//             customCategories: true,
//         },
//     },
//     premium: {
//         name: 'Premium',
//         price: 599, // ₹599/month
//         currency: 'INR',
//         planId: process.env.RAZORPAY_PLAN_PREMIUM,
//         features: {
//             maxExpenses: Infinity,
//             maxBankAccounts: Infinity,
//             maxGroups: Infinity,
//             maxGroupMembers: Infinity,
//             exportData: true,
//             aiInsights: true,
//             prioritySupport: true,
//             recurringExpenses: true,
//             basicReports: true,
//             advancedReports: true,
//             customCategories: true,
//             bankSync: true,
//             multiCurrency: true,
//         },
//     },
//     family: {
//         name: 'Family',
//         price: 899, // ₹899/month
//         currency: 'INR',
//         planId: process.env.RAZORPAY_PLAN_FAMILY,
//         features: {
//             maxExpenses: Infinity,
//             maxBankAccounts: Infinity,
//             maxGroups: Infinity,
//             maxGroupMembers: Infinity,
//             exportData: true,
//             aiInsights: true,
//             prioritySupport: true,
//             recurringExpenses: true,
//             basicReports: true,
//             advancedReports: true,
//             customCategories: true,
//             bankSync: true,
//             multiCurrency: true,
//             familyMembers: 5,
//         },
//     },
// };

// // Helper function to get plan by ID
// const getPlan = (planId) => {
//     return PLANS[planId] || PLANS.free;
// };

// // Helper function to check if user has feature access
// const hasFeatureAccess = (plan, feature) => {
//     const planConfig = getPlan(plan);
//     return planConfig.features[feature] === true || planConfig.features[feature] === Infinity;
// };

// // Helper function to get feature limit
// const getFeatureLimit = (plan, feature) => {
//     const planConfig = getPlan(plan);
//     return planConfig.features[feature] || 0;
// };

// module.exports = {
//     razorpay,
//     PLANS,
//     getPlan,
//     hasFeatureAccess,
//     getFeatureLimit,
// };
