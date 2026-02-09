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
  getSystemHealth
} = require('../controllers/adminController');

router.use(authenticate);
router.use(requireAdmin);

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:userId/plan', updateUserPlan);
router.patch('/users/:userId/status', updateUserStatus);
router.patch('/users/:userId/admin', toggleUserAdmin);
router.delete('/users/:userId', deleteUser);
router.get('/logs', getActivityLogs);
router.get('/health', getSystemHealth);

module.exports = router;
