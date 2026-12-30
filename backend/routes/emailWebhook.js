const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  handleEmailExpenseWebhook,
  getEmailImportSettings,
  getEmailImportLogs,
  updateEmailImportSettings,
  rotateInboundToken,
  streamEmailImportEvents,
} = require('../controllers/emailWebhookController');

// Public webhook endpoint (authenticated via x-webhook-secret + per-user inbound token)
router.post('/email-expense', handleEmailExpenseWebhook);

// Real-time SSE stream for authenticated users (token passed via query or Authorization header)
router.get('/email-expense/stream', streamEmailImportEvents);

// Authenticated SaaS user settings & logs
router.get('/email-expense/settings', authenticate, getEmailImportSettings);
router.get('/email-expense/logs', authenticate, getEmailImportLogs);
router.put('/email-expense/settings', authenticate, updateEmailImportSettings);
router.post('/email-expense/settings/rotate-token', authenticate, rotateInboundToken);

module.exports = router;

