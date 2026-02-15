const { query } = require('../config/database');

/**
 * Get all categories for current user
 */
const getCategories = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT * FROM categories WHERE user_id = $1 ORDER BY is_default DESC, name ASC',
      [req.user.id]
    );

    res.json({
      success: true,
      data: result.rows.map(row => ({
        id: row.id,
        name: row.name,
        icon: row.icon,
        color: row.color,
        is_default: row.is_default,
        created_at: row.created_at
      }))
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new category
 */
const createCategory = async (req, res, next) => {
  try {
    const { name, icon, color } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    if (name.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Category name must be less than 50 characters'
      });
    }

    if (icon && icon.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Icon name must be less than 50 characters'
      });
    }

    if (color && !/^#[0-9A-Fa-f]{6}$/.test(color)) {
      return res.status(400).json({
        success: false,
        message: 'Color must be a valid hex color code'
      });
    }

    const result = await query(
      `INSERT INTO categories (user_id, name, icon, color, is_default)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, name, icon || 'folder', color || '#10b981', false]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: {
        id: result.rows[0].id,
        name: result.rows[0].name,
        icon: result.rows[0].icon,
        color: result.rows[0].color,
        is_default: result.rows[0].is_default,
        created_at: result.rows[0].created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, icon, color } = req.body;

    if (name && name.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Category name must be less than 50 characters'
      });
    }

    if (icon && icon.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Icon name must be less than 50 characters'
      });
    }

    if (color && !/^#[0-9A-Fa-f]{6}$/.test(color)) {
      return res.status(400).json({
        success: false,
        message: 'Color must be a valid hex color code'
      });
    }

    const checkResult = await query(
      'SELECT id, is_default FROM categories WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    if (checkResult.rows[0].is_default) {
      return res.status(403).json({
        success: false,
        message: 'Cannot edit default categories'
      });
    }

    const result = await query(
      `UPDATE categories 
       SET name = COALESCE($1, name),
           icon = COALESCE($2, icon),
           color = COALESCE($3, color)
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [name, icon, color, id, req.user.id]
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: {
        id: result.rows[0].id,
        name: result.rows[0].name,
        icon: result.rows[0].icon,
        color: result.rows[0].color,
        is_default: result.rows[0].is_default
      }
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const checkResult = await query(
      'SELECT id, is_default FROM categories WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    if (checkResult.rows[0].is_default) {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete default categories'
      });
    }

    await query(
      'DELETE FROM categories WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
