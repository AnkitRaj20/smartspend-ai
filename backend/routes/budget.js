const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { activityLogger } = require('../middleware/activityLogger');
const {
  getBudget,
  updateBudget
} = require('../controllers/budgetController');

router.use(authenticate);

router.get('/', getBudget);
router.put('/', activityLogger('UPDATE_BUDGET', 'budget'), updateBudget);

module.exports = router;
