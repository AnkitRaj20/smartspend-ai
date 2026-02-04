const { query } = require('../config/database');

/**
 * Get budget limits for current user
 */
const getBudget = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT * FROM budget_limits WHERE user_id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: result.rows[0].id,
        monthly_limit: parseFloat(result.rows[0].monthly_limit),
        weekly_limit: parseFloat(result.rows[0].weekly_limit),
        created_at: result.rows[0].created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update budget limits
 */
const updateBudget = async (req, res, next) => {
  try {
    const { monthly_limit, weekly_limit } = req.body;

    if (monthly_limit !== undefined && (isNaN(monthly_limit) || monthly_limit < 0)) {
      return res.status(400).json({
        success: false,
        message: 'Monthly limit must be a non-negative number'
      });
    }

    if (weekly_limit !== undefined && (isNaN(weekly_limit) || weekly_limit < 0)) {
      return res.status(400).json({
        success: false,
        message: 'Weekly limit must be a non-negative number'
      });
    }

    const result = await query(
      `UPDATE budget_limits 
       SET monthly_limit = COALESCE($1, monthly_limit),
           weekly_limit = COALESCE($2, weekly_limit)
       WHERE user_id = $3
       RETURNING *`,
      [monthly_limit, weekly_limit, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    res.json({
      success: true,
      message: 'Budget updated successfully',
      data: {
        id: result.rows[0].id,
        monthly_limit: parseFloat(result.rows[0].monthly_limit),
        weekly_limit: parseFloat(result.rows[0].weekly_limit),
        created_at: result.rows[0].created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBudget,
  updateBudget
};
