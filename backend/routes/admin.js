const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');
const {
  getDashboardStats,
  getUsers,
  updateUserPlan,
  updateUserStatus,
  toggleUserAdmin,
  deleteUser,
  getActivityLogs,
  getSystemHealth,
  getAiLogs
} = require('../controllers/adminController');
const {
  getAnalytics,
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getErrorLogs,
  clearErrorLogs,
  getFeatureFlags,
  createFeatureFlag,
  updateFeatureFlag,
  getSupportTickets,
  updateTicketStatus,
  addTicketResponse,
  getPromoCodes,
  createPromoCode,
  togglePromoCode,
  bulkUpdateUsers,
  exportUsers
} = require('../controllers/adminExtendedController');

router.use(authenticate);
router.use(requireAdmin);

// Core
router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:userId/plan', updateUserPlan);
router.patch('/users/:userId/status', updateUserStatus);
router.patch('/users/:userId/admin', toggleUserAdmin);
router.delete('/users/:userId', deleteUser);
router.get('/logs', getActivityLogs);
router.get('/health', getSystemHealth);
router.get('/ai-logs', getAiLogs);

// Analytics
router.get('/analytics', getAnalytics);

// Announcements
router.get('/announcements', getAnnouncements);
router.post('/announcements', createAnnouncement);
router.patch('/announcements/:id', updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// Error Logs
router.get('/error-logs', getErrorLogs);
router.post('/error-logs/clear', clearErrorLogs);

// Feature Flags
router.get('/feature-flags', getFeatureFlags);
router.post('/feature-flags', createFeatureFlag);
router.patch('/feature-flags/:id', updateFeatureFlag);

// Support Tickets
router.get('/tickets', getSupportTickets);
router.patch('/tickets/:id', updateTicketStatus);
router.post('/tickets/:id/responses', addTicketResponse);

// Promo Codes
router.get('/promo-codes', getPromoCodes);
router.post('/promo-codes', createPromoCode);
router.patch('/promo-codes/:id/toggle', togglePromoCode);

// Bulk Actions
router.post('/users/bulk-update', bulkUpdateUsers);
router.get('/users/export', exportUsers);

module.exports = router;
