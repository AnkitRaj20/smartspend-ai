const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getGroups,
  getGroup,
  createGroup,
  updateGroup,
  deleteGroup,
  getGroupMembers,
  addGroupMember,
  updateGroupMember,
  removeGroupMember,
  getGroupExpenses,
  getExpenseSplits,
  createGroupExpense,
  updateGroupExpense,
  deleteGroupExpense,
  getGroupBalances,
  getGroupSettlements,
  createSettlement,
  deleteSettlement,
  joinGroupByInvite
} = require('../controllers/groupsController');

router.use(authenticate);

// Group routes
router.get('/', getGroups);
router.get('/:id', getGroup);
router.post('/', createGroup);
router.put('/:id', updateGroup);
router.delete('/:id', deleteGroup);

// Group member routes
router.get('/:id/members', getGroupMembers);
router.post('/:id/members', addGroupMember);
router.put('/:id/members/:memberId', updateGroupMember);
router.delete('/:id/members/:memberId', removeGroupMember);

// Group expense routes
router.get('/:id/expenses', getGroupExpenses);
router.post('/:id/expenses', createGroupExpense);
router.put('/:id/expenses/:expenseId', updateGroupExpense);
router.delete('/:id/expenses/:expenseId', deleteGroupExpense);

// Get expense splits
router.get('/expenses/:expenseId/splits', getExpenseSplits);

// Group balance routes
router.get('/:id/balances', getGroupBalances);

// Group settlement routes
router.get('/:id/settlements', getGroupSettlements);
router.post('/:id/settlements', createSettlement);
router.delete('/:id/settlements/:settlementId', deleteSettlement);

// Join group by invite code
router.post('/join/:inviteCode', joinGroupByInvite);

module.exports = router;
