const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
    exportExpensesToCSV,
    exportCategoriesToCSV,
} = require('../controllers/exportController');

/**
 * @route   GET /api/export/expenses/csv
 * @desc    Export expenses to CSV
 * @access  Private
 */
router.get('/expenses/csv', authenticate, exportExpensesToCSV);

/**
 * @route   GET /api/export/categories/csv
 * @desc    Export categories to CSV
 * @access  Private
 */
router.get('/categories/csv', authenticate, exportCategoriesToCSV);

module.exports = router;
