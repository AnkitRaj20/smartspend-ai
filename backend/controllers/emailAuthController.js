const bcrypt = require('bcrypt');
const { query } = require('../config/database');
const { sendPasswordResetEmail } = require('../services/emailService');

/**
 * Verify email with token
 */
const verifyEmail = async (req, res, next) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Verification token is required',
            });
        }

        // Verify token using database function
        const result = await query('SELECT verify_email_token($1) as verified', [token]);

        if (!result.rows[0].verified) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired verification token',
            });
        }

        res.json({
            success: true,
            message: 'Email verified successfully',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Request password reset
 */
const requestPasswordReset = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required',
            });
        }

        // Check if user exists
        const userResult = await query(
            'SELECT id, full_name FROM users WHERE email = $1',
            [email.toLowerCase()]
        );

        // Don't reveal if user exists or not (security)
        if (userResult.rows.length === 0) {
            return res.json({
                success: true,
                message: 'If an account exists with that email, a password reset link has been sent',
            });
        }

        const user = userResult.rows[0];

        // Generate reset token
        const tokenResult = await query(
            'SELECT generate_password_reset_token($1) as token',
            [user.id]
        );
        const resetToken = tokenResult.rows[0].token;

        // Send reset email
        await sendPasswordResetEmail(email, user.full_name, resetToken);

        res.json({
            success: true,
            message: 'If an account exists with that email, a password reset link has been sent',
        });
    } catch (error) {
        console.error('Error requesting password reset:', error);
        next(error);
    }
};

/**
 * Reset password with token
 */
const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Token and new password are required',
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long',
            });
        }

        // Verify token and get user ID
        const tokenResult = await query(
            `SELECT user_id FROM password_reset_tokens 
       WHERE token = $1 AND expires_at > NOW() AND used_at IS NULL`,
            [token]
        );

        if (tokenResult.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token',
            });
        }

        const userId = tokenResult.rows[0].user_id;

        // Hash new password
        const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
        const passwordHash = await bcrypt.hash(newPassword, saltRounds);

        // Update password
        await query(
            'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
            [passwordHash, userId]
        );

        // Mark token as used
        await query(
            'UPDATE password_reset_tokens SET used_at = NOW() WHERE token = $1',
            [token]
        );

        // Revoke all refresh tokens for security (password changed)
        await query('UPDATE refresh_tokens SET revoked = true WHERE user_id = $1', [userId]);

        res.json({
            success: true,
            message: 'Password reset successfully. Please login with your new password',
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    verifyEmail,
    requestPasswordReset,
    resetPassword,
};
