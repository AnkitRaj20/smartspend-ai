const { query } = require('../config/database');
const asyncHandler = require("../utils/asyncHandler.util");
const  ApiResponse  = require("../utils/ApiResponse.util");
const  ApiError  = require("../utils/ApiError.util");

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
        created_at: row.created_at,
        is_primary: row.is_primary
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

    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Account name is required'
      });
    }

    if (name.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Account name must be less than 100 characters'
      });
    }

    if (initial_balance !== undefined && isNaN(initial_balance)) {
      return res.status(400).json({
        success: false,
        message: 'Initial balance must be a valid number'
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

    if (name && name.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Account name must be less than 100 characters'
      });
    }

    if (initial_balance !== undefined && isNaN(initial_balance)) {
      return res.status(400).json({
        success: false,
        message: 'Initial balance must be a valid number'
      });
    }

    if (current_balance !== undefined && isNaN(current_balance)) {
      return res.status(400).json({
        success: false,
        message: 'Current balance must be a valid number'
      });
    }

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

const updatePrimaryBankAccount = asyncHandler(async (req, res) => {
  const { id } = req.params
  const userId = req.user.id

  await query('BEGIN')

  try {
    // Remove primary from all user's accounts
    await query(
      'UPDATE bank_accounts SET is_primary = false WHERE user_id = $1',
      [userId]
    )

    // Set selected account as primary
    const { rows } = await query(
      `UPDATE bank_accounts 
       SET is_primary = true 
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, userId]
    )

    if (!rows.length) {
      throw new ApiError(400,'Bank account not found')
    }

    await query('COMMIT')

    res.status(200).json(
      new ApiResponse(200, rows[0], 'Primary bank account updated successfully')
    )
  } catch (error) {
    await query('ROLLBACK')
    console.error('Error updating primary bank account:', error)  
    throw new ApiError(400, error.message || 'Something went wrong')
  }
})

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
  deleteBankAccount,
  updatePrimaryBankAccount
};
