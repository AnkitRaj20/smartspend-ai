const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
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

/**
 * @route   PUT /api/categories/:id
 * @desc    Update category
 * @access  Private
 */
router.put('/:id', updateCategory);

/**
 * @route   DELETE /api/categories/:id
 * @desc    Delete category
 * @access  Private
 */
router.delete('/:id', deleteCategory);

module.exports = router;
