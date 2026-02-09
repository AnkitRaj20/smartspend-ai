const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { activityLogger } = require('../middleware/activityLogger');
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

router.get('/', getGroups);
router.get('/:id', getGroup);
router.post('/', activityLogger('CREATE_GROUP', 'group'), createGroup);
router.put('/:id', activityLogger('UPDATE_GROUP', 'group'), updateGroup);
router.delete('/:id', activityLogger('DELETE_GROUP', 'group'), deleteGroup);
router.get('/:id/members', getGroupMembers);
router.post('/:id/members', activityLogger('ADD_GROUP_MEMBER', 'group'), addGroupMember);
router.put('/:id/members/:memberId', activityLogger('UPDATE_GROUP_MEMBER', 'group'), updateGroupMember);
router.delete('/:id/members/:memberId', activityLogger('REMOVE_GROUP_MEMBER', 'group'), removeGroupMember);
router.get('/:id/expenses', getGroupExpenses);
router.post('/:id/expenses', activityLogger('CREATE_GROUP_EXPENSE', 'group_expense'), createGroupExpense);
router.put('/:id/expenses/:expenseId', activityLogger('UPDATE_GROUP_EXPENSE', 'group_expense'), updateGroupExpense);
router.delete('/:id/expenses/:expenseId', activityLogger('DELETE_GROUP_EXPENSE', 'group_expense'), deleteGroupExpense);
router.get('/expenses/:expenseId/splits', getExpenseSplits);
router.get('/:id/balances', getGroupBalances);
router.get('/:id/settlements', getGroupSettlements);
router.post('/:id/settlements', activityLogger('CREATE_SETTLEMENT', 'settlement'), createSettlement);
router.delete('/:id/settlements/:settlementId', activityLogger('DELETE_SETTLEMENT', 'settlement'), deleteSettlement);
router.post('/join/:inviteCode', activityLogger('JOIN_GROUP', 'group'), joinGroupByInvite);

module.exports = router;
