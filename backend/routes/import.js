const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { upload, importExpenses } = require('../controllers/importController');

/**
 * @route   POST /api/import/expenses
 * @desc    Import expenses from CSV file
 * @access  Private
 */
router.post('/expenses', authenticate, upload.single('file'), importExpenses);

module.exports = router;
