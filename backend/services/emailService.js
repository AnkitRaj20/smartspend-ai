const { resend, EMAIL_CONFIG } = require('../config/email');
const fs = require('fs');
const path = require('path');

/**
 * Email Service
 * Handles sending emails using Resend with HTML templates
 */

/**
 * Load and process HTML email template
 * @param {string} templateName - Name of the template file (without .html)
 * @param {object} variables - Variables to replace in template
 * @returns {string} Processed HTML
 */
function loadTemplate(templateName, variables = {}) {
    try {
        const templatePath = path.join(__dirname, '..', 'templates', 'emails', `${templateName}.html`);
        let html = fs.readFileSync(templatePath, 'utf8');

        // Replace variables in template
        Object.keys(variables).forEach((key) => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            html = html.replace(regex, variables[key]);
        });

        return html;
    } catch (error) {
        console.error(`Error loading template ${templateName}:`, error.message);
        throw new Error(`Failed to load email template: ${templateName}`);
    }
}

/**
 * Send email using Resend
 * @param {object} options - Email options
 * @returns {Promise} Resend response
 */
async function sendEmail({ to, subject, html, text }) {
    try {
        const emailData = {
            from: "Finoryx <no-reply@ankitcodes.tech>",
            to,
            subject,
            reply_to: EMAIL_CONFIG.replyTo,
        };
        
        // Use HTML if provided, otherwise use text
        if (html) {
            emailData.html = html;
        } else if (text) {
            emailData.text = text;
        }
        
        const response = await resend.emails.send(emailData);

        console.log(`✅ Email sent to ${to}: ${subject}`);
        return response;
    } catch (error) {
        console.error(`❌ Failed to send email to ${to}:`, error.message);
        throw error;
    }
}

/**
 * Send welcome email to new user
 */
async function sendWelcomeEmail(userEmail, userName) {
    const html = loadTemplate('welcome', {
        userName,
        appName: EMAIL_CONFIG.appName,
        appUrl: EMAIL_CONFIG.appUrl,
        loginUrl: `${EMAIL_CONFIG.appUrl}/login`,
    });

    return sendEmail({
        to: userEmail,
        subject: `Welcome to ${EMAIL_CONFIG.appName}! 🎉`,
        html,
    });
}

/**
 * Send email verification
 */
async function sendVerificationEmail(userEmail, userName, verificationToken) {
    const verificationUrl = `${EMAIL_CONFIG.appUrl}/verify-email?token=${verificationToken}`;

    const html = loadTemplate('verify-email', {
        userName,
        appName: EMAIL_CONFIG.appName,
        verificationUrl,
    });

    return sendEmail({
        to: userEmail,
        subject: `Verify your ${EMAIL_CONFIG.appName} email`,
        html,
    });
}

/**
 * Send password reset email
 */
async function sendPasswordResetEmail(userEmail, userName, resetToken) {
    const resetUrl = `${EMAIL_CONFIG.appUrl}/reset-password?token=${resetToken}`;

    const html = loadTemplate('password-reset', {
        userName,
        appName: EMAIL_CONFIG.appName,
        resetUrl,
        supportEmail: EMAIL_CONFIG.replyTo,
    });

    return sendEmail({
        to: userEmail,
        subject: `Reset your ${EMAIL_CONFIG.appName} password`,
        html,
    });
}

/**
 * Send budget alert email
 */
async function sendBudgetAlertEmail(userEmail, userName="user", percentage, spent, limit,message) {
    const html = loadTemplate('budget-alert', {
        userName,
        appName: EMAIL_CONFIG.appName,
        percentage: Math.round(percentage),
        spent: spent.toFixed(2),
        limit: limit.toFixed(2),
        dashboardUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
        message,
    });

    return sendEmail({
        to: userEmail,
        subject: `⚠️ Budget Alert: at ${Math.round(percentage)}%`,
        html,
    });
}

/**
 * Send weekly summary email
 */
async function sendWeeklySummaryEmail(userEmail, userName, summaryData) {
    const {
        totalSpent,
        expenseCount,
        topCategory,
        topCategoryAmount,
        comparisonPercentage,
    } = summaryData;

    const html = loadTemplate('weekly-summary', {
        userName,
        appName: EMAIL_CONFIG.appName,
        totalSpent: totalSpent.toFixed(2),
        expenseCount,
        topCategory,
        topCategoryAmount: topCategoryAmount.toFixed(2),
        comparisonText: comparisonPercentage > 0
            ? `${Math.abs(comparisonPercentage)}% more`
            : `${Math.abs(comparisonPercentage)}% less`,
        comparisonClass: comparisonPercentage > 0 ? 'increase' : 'decrease',
        dashboardUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
    });

    return sendEmail({
        to: userEmail,
        subject: `Your Weekly Financial Summary - ${EMAIL_CONFIG.appName}`,
        html,
    });
}

/**
 * Send payment receipt email
 */
async function sendPaymentReceiptEmail(userEmail, userName, receiptData) {
    const { amount, planName, invoiceUrl, date } = receiptData;

    const html = loadTemplate('payment-receipt', {
        userName,
        appName: EMAIL_CONFIG.appName,
        amount: (amount / 100).toFixed(2),
        planName,
        invoiceUrl,
        date: new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }),
        billingUrl: `${EMAIL_CONFIG.appUrl}/billing`,
    });

    return sendEmail({
        to: userEmail,
        subject: `Payment Receipt - ${EMAIL_CONFIG.appName}`,
        html,
    });
}

module.exports = {
    sendEmail,
    sendWelcomeEmail,
    sendVerificationEmail,
    sendPasswordResetEmail,
    sendBudgetAlertEmail,
    sendWeeklySummaryEmail,
    sendPaymentReceiptEmail,
};
