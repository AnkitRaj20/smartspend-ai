const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getExpenses,
  getCurrentMonthExpenses,
  createExpense,
  updateExpense,
  deleteExpense
} = require('../controllers/expensesController');

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/expenses
 * @desc    Get all expenses for current user
 * @access  Private
 */
router.get('/', getExpenses);

/**
 * @route   GET /api/expenses/current-month
 * @desc    Get current month expenses
 * @access  Private
 */
router.get('/current-month', getCurrentMonthExpenses);

/**
 * @route   POST /api/expenses
 * @desc    Create new expense
 * @access  Private
 */
router.post('/', createExpense);

/**
 * @route   PUT /api/expenses/:id
 * @desc    Update expense
 * @access  Private
 */
router.put('/:id', updateExpense);

/**
 * @route   DELETE /api/expenses/:id
 * @desc    Delete expense
 * @access  Private
 */
router.delete('/:id', deleteExpense);

module.exports = router;
