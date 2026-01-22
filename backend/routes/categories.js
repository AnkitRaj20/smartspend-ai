const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getCategories,
  createCategory
} = require('../controllers/categoriesController');

router.use(authenticate);

/**
 * @route   GET /api/categories
 * @desc    Get all categories for current user
 * @access  Private
 */
router.get('/', getCategories);

/**
 * @route   POST /api/categories
 * @desc    Create new category
 * @access  Private
 */
router.post('/', createCategory);

module.exports = router;
