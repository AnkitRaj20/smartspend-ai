const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { activityLogger } = require('../middleware/activityLogger');
const {
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  getCurrentUser,
  updateUser,
  changePassword
} = require('../controllers/authController');
const {
  verifyEmail,
  requestPasswordReset,
  resetPassword
} = require('../controllers/emailAuthController');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: 'Too many password reset requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, activityLogger('USER_REGISTER', 'user'), register);
router.post('/login', authLimiter, activityLogger('USER_LOGIN', 'user'), login);
router.post('/refresh', refreshToken);
router.post('/logout', activityLogger('USER_LOGOUT', 'user'), logout);
router.post('/logout-all', authenticate, activityLogger('USER_LOGOUT_ALL', 'user'), logoutAll);
router.get('/me', authenticate, getCurrentUser);
router.put('/me', authenticate, activityLogger('UPDATE_PROFILE', 'user'), updateUser);
router.put('/change-password', authenticate, activityLogger('CHANGE_PASSWORD', 'user'), changePassword);
router.post('/verify-email', verifyEmail);
router.post('/request-password-reset', passwordResetLimiter, requestPasswordReset);
router.post('/reset-password', passwordResetLimiter, activityLogger('RESET_PASSWORD', 'user'), resetPassword);

module.exports = router;
