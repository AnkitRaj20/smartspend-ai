const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getBankAccounts,
  createBankAccount,
  updateBankAccount,
  deleteBankAccount,
  updatePrimaryBankAccount
} = require('../controllers/bankAccountsController');

router.use(authenticate);

/**
 * @route   GET /api/bank-accounts
 * @desc    Get all bank accounts
 * @access  Private
 */
router.get('/', getBankAccounts);

/**
 * @route   POST /api/bank-accounts
 * @desc    Create new bank account
 * @access  Private
 */
router.post('/', createBankAccount);

/**
 * @route   PUT /api/bank-accounts/:id/primary
 * @desc    Update primary bank account
 * @access  Private
 */
router.put('/:id/primary', updatePrimaryBankAccount);

/**
 * @route   PUT /api/bank-accounts/:id
 * @desc    Update bank account
 * @access  Private
 */
router.put('/:id', updateBankAccount);

/**
 * @route   DELETE /api/bank-accounts/:id
 * @desc    Delete bank account
 * @access  Private
 */
router.delete('/:id', deleteBankAccount);

module.exports = router;
