const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { activityLogger } = require('../middleware/activityLogger');
const {
  getExpenses,
  getCurrentMonthExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  searchExpenses,
  bulkDeleteExpenses,
  bulkUpdateExpenses,
  moveExpenseToGroup
} = require('../controllers/expensesController');
const { parseExpense, scanReceipt } = require('../controllers/expenseParserController');

// All routes require authentication
router.use(authenticate);

// Ensure upload route is processed before /:id routes
router.post('/parse', parseExpense);
router.post('/scan-receipt', scanReceipt);

router.get('/', getExpenses);
router.get('/current-month', getCurrentMonthExpenses);
router.post('/', activityLogger('CREATE_EXPENSE', 'expense'), createExpense);
router.put('/:id', activityLogger('UPDATE_EXPENSE', 'expense'), updateExpense);
router.delete('/:id', activityLogger('DELETE_EXPENSE', 'expense'), deleteExpense);
router.get('/search', searchExpenses);
router.post('/bulk-delete', activityLogger('BULK_DELETE_EXPENSES', 'expense'), bulkDeleteExpenses);
router.post('/bulk-update', activityLogger('BULK_UPDATE_EXPENSES', 'expense'), bulkUpdateExpenses);
router.post('/:id/move-to-group', activityLogger('MOVE_EXPENSE_TO_GROUP', 'group_expense'), moveExpenseToGroup);

module.exports = router;
