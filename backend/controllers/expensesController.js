const { query } = require("../config/database");
const { sendBudgetAlertEmail } = require("../services/emailService");
const checkAndSendBudgetAlert = require("../services/budgetAlertService");
const asyncHandler = require("../utils/asyncHandler.util");
const ApiResponse = require("../utils/ApiResponse.util");
const { sendPushNotification } = require("./notificationController");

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
      [req.user.id],
    );

    const expenses = result.rows.map((row) => ({
      id: row.id,
      amount: parseFloat(row.amount),
      description: row.description,
      date: row.date,
      category_id: row.category_id,
      bank_account_id: row.bank_account_id,
      is_recurring: row.is_recurring,
      type: row.type || 'expense',
      created_at: row.created_at,
      categories: row.category_id
        ? {
          name: row.category_name,
          icon: row.category_icon,
          color: row.category_color,
        }
        : null,
      bank_accounts: row.bank_account_id
        ? {
          name: row.bank_account_name,
        }
        : null,
    }));

    res.json({
      success: true,
      data: expenses,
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
    // For India-only users: Calculate month boundaries in IST (UTC+5:30)
    const now = new Date();

    // Convert to IST by adding 5 hours and 30 minutes
    const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
    const istDate = new Date(now.getTime() + istOffset);

    // Get year and month in IST
    const year = istDate.getUTCFullYear();
    const month = istDate.getUTCMonth(); // Now this is the IST month

    // Format dates as YYYY-MM-DD strings for DATE column comparison
    const startOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const endOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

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
      [
        req.user.id,
        startOfMonth,
        endOfMonth,
      ],
    );

    const expenses = result.rows.map((row) => ({
      id: row.id,
      amount: parseFloat(row.amount),
      description: row.description,
      date: row.date,
      category_id: row.category_id,
      bank_account_id: row.bank_account_id,
      is_recurring: row.is_recurring,
      type: row.type || 'expense',
      created_at: row.created_at,
      categories: row.category_id
        ? {
          name: row.category_name,
          icon: row.category_icon,
          color: row.category_color,
        }
        : null,
      bank_accounts: row.bank_account_id
        ? {
          name: row.bank_account_name,
        }
        : null,
    }));

    res.json({
      success: true,
      data: expenses,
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
    const { amount, description, category_id, bank_account_id, date, type } =
      req.body;

    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid positive amount is required",
      });
    }

    if (description && description.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Description must be less than 500 characters",
      });
    }

    const result = await query(
      `INSERT INTO expenses (user_id, amount, description, category_id, bank_account_id, date, type)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        req.user.id,
        amount,
        description || null,
        category_id || null,
        bank_account_id || null,
        date || new Date().toISOString().split("T")[0],
        type || 'expense',
      ],
    );

    res.status(201).json({
      success: true,
      message: "Expense created successfully",
      data: {
        id: result.rows[0].id,
        amount: parseFloat(result.rows[0].amount),
        description: result.rows[0].description,
        date: result.rows[0].date,
        category_id: result.rows[0].category_id,
        bank_account_id: result.rows[0].bank_account_id,
        is_recurring: result.rows[0].is_recurring,
        created_at: result.rows[0].created_at,
      },
    });

    // Check budget limits and send alerts if needed (async, don't wait)
    if (category_id) {
      checkAndSendBudgetAlert(
        req.user.id,
        req.user.email,
        req.user.full_name,
        category_id,
      ).catch((err) => console.error("Failed to check budget alert:", err));
    }

    // Send push notification
    sendPushNotification(req.user.id, {
      title: type === 'income' ? "Income Added" : "Expense Created",
      body: `${type === 'income' ? 'Income' : 'Expense'} of ₹${amount} ${description ? `for ${description}` : ''} added successfully`,
      url: '/dashboard',
    }).catch((err) => console.error("Failed to send push notification:", err));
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
    const { amount, description, category_id, bank_account_id, date, type } =
      req.body;

    if (amount !== undefined && (isNaN(amount) || amount <= 0)) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive number",
      });
    }

    if (description && description.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Description must be less than 500 characters",
      });
    }

    // Check ownership
    const checkResult = await query(
      "SELECT id FROM expenses WHERE id = $1 AND user_id = $2",
      [id, req.user.id],
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    const result = await query(
      `UPDATE expenses 
       SET amount = COALESCE($1, amount),
           description = COALESCE($2, description),
           category_id = COALESCE($3, category_id),
           bank_account_id = COALESCE($4, bank_account_id),
           date = COALESCE($5, date),
           type = COALESCE($6, type)
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [
        amount,
        description,
        category_id,
        bank_account_id,
        date,
        type,
        id,
        req.user.id,
      ],
    );

    res.json({
      success: true,
      message: "Expense updated successfully",
      data: {
        id: result.rows[0].id,
        amount: parseFloat(result.rows[0].amount),
        description: result.rows[0].description,
        date: result.rows[0].date,
        category_id: result.rows[0].category_id,
        bank_account_id: result.rows[0].bank_account_id,
        is_recurring: result.rows[0].is_recurring,
        created_at: result.rows[0].created_at,
      },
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
      "DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    res.json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Advanced search expenses with filters
 */
const searchExpenses = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      q, // text search
      category_id,
      account_id,
      min_amount,
      max_amount,
      date_from,
      date_to,
      sort_by = "date",
      order = "DESC",
    } = req.query;

    let whereConditions = ["e.user_id = $1"];
    let params = [userId];
    let paramIndex = 2;

    // Text search in description
    if (q) {
      whereConditions.push(`e.description ILIKE $${paramIndex++}`);
      params.push(`%${q}%`);
    }

    // Category filter
    if (category_id) {
      whereConditions.push(`e.category_id = $${paramIndex++}`);
      params.push(category_id);
    }

    // Account filter
    if (account_id) {
      whereConditions.push(`e.bank_account_id = $${paramIndex++}`);
      params.push(account_id);
    }

    // Amount range
    if (min_amount) {
      whereConditions.push(`e.amount >= $${paramIndex++}`);
      params.push(parseFloat(min_amount));
    }

    if (max_amount) {
      whereConditions.push(`e.amount <= $${paramIndex++}`);
      params.push(parseFloat(max_amount));
    }

    // Date range
    if (date_from) {
      whereConditions.push(`e.date >= $${paramIndex++}`);
      params.push(date_from);
    }

    if (date_to) {
      whereConditions.push(`e.date <= $${paramIndex++}`);
      params.push(date_to);
    }

    // Validate sort column
    const allowedSortColumns = ["date", "amount", "description", "created_at"];
    const sortColumn = allowedSortColumns.includes(sort_by) ? sort_by : "date";
    const sortOrder = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

    // Build ORDER BY clause safely
    const orderByClause = sortColumn === "date" ? "e.date" :
                          sortColumn === "amount" ? "e.amount" :
                          sortColumn === "description" ? "e.description" :
                          "e.created_at";

    const result = await query(
      `SELECT e.*, 
              c.name as category_name, c.icon as category_icon, c.color as category_color,
              ba.name as bank_account_name
       FROM expenses e
       LEFT JOIN categories c ON c.id = e.category_id
       LEFT JOIN bank_accounts ba ON ba.id = e.bank_account_id
       WHERE ${whereConditions.join(" AND ")}
       ORDER BY ${orderByClause} ${sortOrder}, e.created_at DESC`,
      params,
    );

    const expenses = result.rows.map((row) => ({
      id: row.id,
      amount: parseFloat(row.amount),
      description: row.description,
      date: row.date,
      category_id: row.category_id,
      bank_account_id: row.bank_account_id,
      type: row.type || 'expense',
      created_at: row.created_at,
      categories: row.category_id
        ? {
          name: row.category_name,
          icon: row.category_icon,
          color: row.category_color,
        }
        : null,
      bank_accounts: row.bank_account_id
        ? {
          name: row.bank_account_name,
        }
        : null,
    }));

    res.json({
      success: true,
      count: expenses.length,
      data: expenses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk delete expenses
 */
const bulkDeleteExpenses = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide an array of expense IDs",
    });
  }

  // Delete only user's expenses
  const result = await query(
    "DELETE FROM expenses WHERE user_id = $1 AND id = ANY($2::uuid[]) RETURNING id",
    [userId, ids],
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result.rows.length,
        `Deleted ${result.rows.length} expenses`,
      ),
    );
});

/**
 * Bulk update expenses (category)
 */
const bulkUpdateExpenses = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { ids, category_id } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide an array of expense IDs",
      });
    }

    if (!category_id) {
      return res.status(400).json({
        success: false,
        message: "Please provide a category_id",
      });
    }

    // Verify category belongs to user
    const categoryCheck = await query(
      "SELECT id FROM categories WHERE id = $1 AND user_id = $2",
      [category_id, userId],
    );

    if (categoryCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Update only user's expenses
    const result = await query(
      "UPDATE expenses SET category_id = $1, updated_at = NOW() WHERE user_id = $2 AND id = ANY($3::uuid[]) RETURNING id",
      [category_id, userId, ids],
    );

    res.json({
      success: true,
      message: `Updated ${result.rows.length} expenses`,
      updated: result.rows.length,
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
  deleteExpense,
  searchExpenses,
  bulkDeleteExpenses,
  bulkUpdateExpenses,
};
