const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getExpenses,
  getCurrentMonthExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  searchExpenses,
  bulkDeleteExpenses,
  bulkUpdateExpenses
} = require('../controllers/expensesController');
const { parseExpense } = require('../controllers/expenseParserController');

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

/**
 * @route   GET /api/expenses/search
 * @desc    Advanced search expenses with filters
 * @access  Private
 */
router.get('/search', searchExpenses);

/**
 * @route   POST /api/expenses/bulk-delete
 * @desc    Bulk delete expenses
 * @access  Private
 */
router.post('/bulk-delete', bulkDeleteExpenses);

/**
 * @route   POST /api/expenses/bulk-update
 * @desc    Bulk update expenses (category)
 * @access  Private
 */
router.post('/bulk-update', bulkUpdateExpenses);

router.post('/parse', parseExpense);

module.exports = router;
