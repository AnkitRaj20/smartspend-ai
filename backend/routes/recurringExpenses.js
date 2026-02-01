const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getRecurringExpenses,
  createRecurringExpense,
  updateRecurringExpense,
  toggleRecurringExpense,
  deleteRecurringExpense,
  processRecurringExpenses
} = require('../controllers/recurringExpensesController');

router.use(authenticate);

/**
 * @route   GET /api/recurring-expenses
 * @desc    Get all recurring expenses
 * @access  Private
 */
router.get('/', getRecurringExpenses);

/**
 * @route   POST /api/recurring-expenses
 * @desc    Create new recurring expense
 * @access  Private
 */
router.post('/', createRecurringExpense);

/**
 * @route   PUT /api/recurring-expenses/:id
 * @desc    Update recurring expense
 * @access  Private
 */
router.put('/:id', updateRecurringExpense);

/**
 * @route   PUT /api/recurring-expenses/:id/toggle
 * @desc    Toggle recurring expense active status
 * @access  Private
 */
router.put('/:id/toggle', toggleRecurringExpense);

/**
 * @route   DELETE /api/recurring-expenses/:id
 * @desc    Delete recurring expense
 * @access  Private
 */
router.delete('/:id', deleteRecurringExpense);

/**
 * @route   POST /api/recurring-expenses/process
 * @desc    Process due recurring expenses
 * @access  Private
 */
router.post('/process', processRecurringExpenses);

module.exports = router;
