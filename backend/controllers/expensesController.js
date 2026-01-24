const { query } = require('../config/database');
const { sendBudgetAlertEmail } = require('../services/emailService');
const checkAndSendBudgetAlert = require('../services/budgetAlertService');

/**
 * Get all expenses for current user
 */
const getExpenses = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT e.*, 
              c.name as category_name, c.icon as category_icon, c.color as category_color,
              ba.name as bank_account_name
       FROM expenses e
       LEFT JOIN categories c ON c.id = e.category_id
       LEFT JOIN bank_accounts ba ON ba.id = e.bank_account_id
       WHERE e.user_id = $1
       ORDER BY e.date DESC, e.created_at DESC`,
      [req.user.id]
    );

    const expenses = result.rows.map(row => ({
      id: row.id,
      amount: parseFloat(row.amount),
      description: row.description,
      date: row.date,
      category_id: row.category_id,
      bank_account_id: row.bank_account_id,
      is_recurring: row.is_recurring,
      created_at: row.created_at,
      categories: row.category_id ? {
        name: row.category_name,
        icon: row.category_icon,
        color: row.category_color
      } : null,
      bank_accounts: row.bank_account_id ? {
        name: row.bank_account_name
      } : null
    }));

    res.json({
      success: true,
      data: expenses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current month expenses
 */
const getCurrentMonthExpenses = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const result = await query(
      `SELECT e.*, 
              c.name as category_name, c.icon as category_icon, c.color as category_color,
              ba.name as bank_account_name
       FROM expenses e
       LEFT JOIN categories c ON c.id = e.category_id
       LEFT JOIN bank_accounts ba ON ba.id = e.bank_account_id
       WHERE e.user_id = $1 
         AND e.date >= $2 
         AND e.date <= $3
       ORDER BY e.date DESC, e.created_at DESC`,
      [req.user.id, startOfMonth.toISOString().split('T')[0], endOfMonth.toISOString().split('T')[0]]
    );

    const expenses = result.rows.map(row => ({
      id: row.id,
      amount: parseFloat(row.amount),
      description: row.description,
      date: row.date,
      category_id: row.category_id,
      bank_account_id: row.bank_account_id,
      is_recurring: row.is_recurring,
      created_at: row.created_at,
      categories: row.category_id ? {
        name: row.category_name,
        icon: row.category_icon,
        color: row.category_color
      } : null,
      bank_accounts: row.bank_account_id ? {
        name: row.bank_account_name
      } : null
    }));

    res.json({
      success: true,
      data: expenses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new expense
 */
const createExpense = async (req, res, next) => {
  try {
    const { amount, description, category_id, bank_account_id, date } = req.body;

    if (!amount) {
      return res.status(400).json({
        success: false,
        message: 'Amount is required'
      });
    }

    const result = await query(
      `INSERT INTO expenses (user_id, amount, description, category_id, bank_account_id, date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.id, amount, description || null, category_id || null, bank_account_id || null, date || new Date().toISOString().split('T')[0]]
    );

    res.status(201).json({
      success: true,
      message: 'Expense created successfully',
      data: {
        id: result.rows[0].id,
        amount: parseFloat(result.rows[0].amount),
        description: result.rows[0].description,
        date: result.rows[0].date,
        category_id: result.rows[0].category_id,
        bank_account_id: result.rows[0].bank_account_id,
        is_recurring: result.rows[0].is_recurring,
        created_at: result.rows[0].created_at
      }
    });

    // Check budget limits and send alerts if needed (async, don't wait)
    if (category_id) {
      checkAndSendBudgetAlert(req.user.id, req.user.email, req.user.full_name, category_id)
        .catch(err => console.error('Failed to check budget alert:', err));
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Update expense
 */
const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, description, category_id, bank_account_id, date } = req.body;

    // Check ownership
    const checkResult = await query('SELECT id FROM expenses WHERE id = $1 AND user_id = $2', [id, req.user.id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    const result = await query(
      `UPDATE expenses 
       SET amount = COALESCE($1, amount),
           description = COALESCE($2, description),
           category_id = COALESCE($3, category_id),
           bank_account_id = COALESCE($4, bank_account_id),
           date = COALESCE($5, date)
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [amount, description, category_id, bank_account_id, date, id, req.user.id]
    );

    res.json({
      success: true,
      message: 'Expense updated successfully',
      data: {
        id: result.rows[0].id,
        amount: parseFloat(result.rows[0].amount),
        description: result.rows[0].description,
        date: result.rows[0].date,
        category_id: result.rows[0].category_id,
        bank_account_id: result.rows[0].bank_account_id,
        is_recurring: result.rows[0].is_recurring,
        created_at: result.rows[0].created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete expense
 */
const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExpenses,
  getCurrentMonthExpenses,
  createExpense,
  updateExpense,
  deleteExpense
};
