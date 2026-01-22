const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getBudget,
  updateBudget
} = require('../controllers/budgetController');

router.use(authenticate);

/**
 * @route   GET /api/budget
 * @desc    Get budget limits
 * @access  Private
 */
router.get('/', getBudget);

/**
 * @route   PUT /api/budget
 * @desc    Update budget limits
 * @access  Private
 */
router.put('/', updateBudget);

module.exports = router;
