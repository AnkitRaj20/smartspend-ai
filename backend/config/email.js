const { Resend } = require('resend');
require('dotenv').config();

// Initialize Resend with API key
const resend = new Resend(process.env.RESEND_API_KEY);

// Email configuration
const EMAIL_CONFIG = {
    from: process.env.FROM_EMAIL || 'noreply@finoryx.com',
    replyTo: process.env.SUPPORT_EMAIL || 'support@finoryx.com',
    appName: 'Finoryx',
    appUrl: process.env.FRONTEND_URL || 'http://localhost:8082',
};

module.exports = {
    resend,
    EMAIL_CONFIG,
};
