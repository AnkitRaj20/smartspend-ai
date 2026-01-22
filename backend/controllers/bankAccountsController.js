const { query } = require('../config/database');

/**
 * Get all bank accounts for current user
 */
const getBankAccounts = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT * FROM bank_accounts WHERE user_id = $1 ORDER BY created_at ASC',
      [req.user.id]
    );

    res.json({
      success: true,
      data: result.rows.map(row => ({
        id: row.id,
        name: row.name,
        initial_balance: parseFloat(row.initial_balance),
        current_balance: parseFloat(row.current_balance),
        created_at: row.created_at
      }))
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new bank account
 */
const createBankAccount = async (req, res, next) => {
  try {
    const { name, initial_balance } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Account name is required'
      });
    }

    const balance = initial_balance || 0;

    const result = await query(
      `INSERT INTO bank_accounts (user_id, name, initial_balance, current_balance)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, name, balance, balance]
    );

    res.status(201).json({
      success: true,
      message: 'Bank account created successfully',
      data: {
        id: result.rows[0].id,
        name: result.rows[0].name,
        initial_balance: parseFloat(result.rows[0].initial_balance),
        current_balance: parseFloat(result.rows[0].current_balance),
        created_at: result.rows[0].created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update bank account
 */
const updateBankAccount = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, initial_balance, current_balance } = req.body;

    // Check ownership
    const checkResult = await query('SELECT id FROM bank_accounts WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Bank account not found'
      });
    }

    const result = await query(
      `UPDATE bank_accounts 
       SET name = COALESCE($1, name),
           initial_balance = COALESCE($2, initial_balance),
           current_balance = COALESCE($3, current_balance)
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [name, initial_balance, current_balance, id, req.user.id]
    );

    res.json({
      success: true,
      message: 'Bank account updated successfully',
      data: {
        id: result.rows[0].id,
        name: result.rows[0].name,
        initial_balance: parseFloat(result.rows[0].initial_balance),
        current_balance: parseFloat(result.rows[0].current_balance),
        created_at: result.rows[0].created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete bank account
 */
const deleteBankAccount = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM bank_accounts WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Bank account not found'
      });
    }

    res.json({
      success: true,
      message: 'Bank account deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBankAccounts,
  createBankAccount,
  updateBankAccount,
  deleteBankAccount
};
