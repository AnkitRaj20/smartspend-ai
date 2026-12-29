const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  handleEmailExpenseWebhook,
  getEmailImportSettings,
  updateEmailImportSettings,
  rotateInboundToken,
} = require('../controllers/emailWebhookController');

// Public webhook endpoint (authenticated via x-webhook-secret + per-user inbound token)
router.post('/email-expense', handleEmailExpenseWebhook);

// Authenticated SaaS user settings & logs
router.get('/email-expense/settings', authenticate, getEmailImportSettings);
router.put('/email-expense/settings', authenticate, updateEmailImportSettings);
router.post('/email-expense/settings/rotate-token', authenticate, rotateInboundToken);

module.exports = router;

