const { query } = require('../config/database');

/**
 * Get all recurring expenses for current user
 */
const getRecurringExpenses = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT re.*, 
              c.name as category_name, c.icon as category_icon, c.color as category_color,
              ba.name as bank_account_name
       FROM recurring_expenses re
       LEFT JOIN categories c ON c.id = re.category_id
       LEFT JOIN bank_accounts ba ON ba.id = re.bank_account_id
       WHERE re.user_id = $1
       ORDER BY re.next_due_date ASC`,
      [req.user.id]
    );

    const recurringExpenses = result.rows.map(row => ({
      id: row.id,
      amount: parseFloat(row.amount),
      description: row.description,
      category_id: row.category_id,
      bank_account_id: row.bank_account_id,
      frequency: row.frequency,
      type: row.type,
      next_due_date: row.next_due_date,
      is_active: row.is_active,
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
      data: recurringExpenses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new recurring expense
 */
const createRecurringExpense = async (req, res, next) => {
  try {
    const { amount, description, category_id, bank_account_id, frequency, type, next_due_date } = req.body;

    if (!amount || !frequency) {
      return res.status(400).json({
        success: false,
        message: 'Amount and frequency are required'
      });
    }

    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a positive number'
      });
    }

    const validFrequencies = ['daily', 'weekly', 'monthly', 'weekdays_5', 'weekdays_6', 'yearly'];
    if (!validFrequencies.includes(frequency)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid frequency. Must be daily, weekly, monthly, weekdays_5, weekdays_6 or yearly'
      });
    }

    if (description && description.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Description must be less than 500 characters'
      });
    }

    const result = await query(
      `INSERT INTO recurring_expenses (user_id, amount, description, category_id, bank_account_id, frequency, type, next_due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [req.user.id, amount, description || null, category_id || null, bank_account_id || null, frequency, type || 'expense', next_due_date || new Date().toISOString().split('T')[0]]
    );

    res.status(201).json({
      success: true,
      message: 'Recurring expense created successfully',
      data: {
        id: result.rows[0].id,
        amount: parseFloat(result.rows[0].amount),
        description: result.rows[0].description,
        category_id: result.rows[0].category_id,
        bank_account_id: result.rows[0].bank_account_id,
        frequency: result.rows[0].frequency,
        type: result.rows[0].type,
        next_due_date: result.rows[0].next_due_date,
        is_active: result.rows[0].is_active,
        created_at: result.rows[0].created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update recurring expense
 */
const updateRecurringExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, description, category_id, bank_account_id, frequency, type, next_due_date } = req.body;

    if (amount !== undefined && (isNaN(amount) || amount <= 0)) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a positive number'
      });
    }

    if (frequency) {
      const validFrequencies = ['daily', 'weekly', 'monthly', 'yearly'];
      if (!validFrequencies.includes(frequency)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid frequency'
        });
      }
    }

    if (description && description.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Description must be less than 500 characters'
      });
    }

    // Check ownership
    const checkResult = await query(
      'SELECT id FROM recurring_expenses WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Recurring expense not found'
      });
    }

    const result = await query(
      `UPDATE recurring_expenses 
       SET amount = COALESCE($1, amount),
           description = COALESCE($2, description),
           category_id = COALESCE($3, category_id),
           bank_account_id = COALESCE($4, bank_account_id),
           frequency = COALESCE($5, frequency),
           type = COALESCE($6, type),
           next_due_date = COALESCE($7, next_due_date)
       WHERE id = $8 AND user_id = $9
       RETURNING *`,
      [amount, description, category_id, bank_account_id, frequency, type, next_due_date, id, req.user.id]
    );

    res.json({
      success: true,
      message: 'Recurring expense updated successfully',
      data: {
        id: result.rows[0].id,
        amount: parseFloat(result.rows[0].amount),
        description: result.rows[0].description,
        category_id: result.rows[0].category_id,
        bank_account_id: result.rows[0].bank_account_id,
        frequency: result.rows[0].frequency,
        type: result.rows[0].type,
        next_due_date: result.rows[0].next_due_date,
        is_active: result.rows[0].is_active
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle recurring expense active status
 */
const toggleRecurringExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (is_active === undefined) {
      return res.status(400).json({
        success: false,
        message: 'is_active is required'
      });
    }

    const result = await query(
      `UPDATE recurring_expenses 
       SET is_active = $1
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
      [is_active, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Recurring expense not found'
      });
    }

    res.json({
      success: true,
      message: 'Recurring expense updated successfully',
      data: {
        id: result.rows[0].id,
        is_active: result.rows[0].is_active
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete recurring expense
 */
const deleteRecurringExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM recurring_expenses WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Recurring expense not found'
      });
    }

    res.json({
      success: true,
      message: 'Recurring expense deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Process recurring expenses (create actual expenses from due items)
 */
const processRecurringExpenses = async (req, res, next) => {
  try {
    const result = await query('SELECT process_recurring_expenses() as count');
    const count = result.rows[0].count;

    res.json({
      success: true,
      message: `Processed ${count} recurring expense(s)`,
      data: { count }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecurringExpenses,
  createRecurringExpense,
  updateRecurringExpense,
  toggleRecurringExpense,
  deleteRecurringExpense,
  processRecurringExpenses
};
