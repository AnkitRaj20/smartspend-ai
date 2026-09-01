const { query, getClient } = require('../config/database');
const { createGroupNotification } = require('../services/notificationService');

/**
 * Get all groups for current user
 */
const getGroups = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT g.*, 
              COUNT(DISTINCT gm.id) as member_count
       FROM groups g
       LEFT JOIN group_members gm ON gm.group_id = g.id
       WHERE g.id IN (
         SELECT group_id FROM group_members WHERE user_id = $1
       ) OR g.created_by = $1
       GROUP BY g.id
       ORDER BY g.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single group
 */
const getGroup = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'SELECT * FROM groups WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new group
 */
const createGroup = async (req, res, next) => {
  const client = await getClient();

  try {
    const { name, description } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Group name is required'
      });
    }

    if (name.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Group name must be less than 100 characters'
      });
    }

    if (description && description.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Description must be less than 500 characters'
      });
    }

    await client.query('BEGIN');

    // Create group
    const groupResult = await client.query(
      `INSERT INTO groups (name, description, created_by)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, description || null, req.user.id]
    );

    const group = groupResult.rows[0];

    // Add creator as first member
    const userResult = await client.query(
      'SELECT full_name, email FROM users WHERE id = $1',
      [req.user.id]
    );

    await client.query(
      `INSERT INTO group_members (group_id, user_id, name, email)
       VALUES ($1, $2, $3, $4)`,
      [group.id, req.user.id, userResult.rows[0].full_name, userResult.rows[0].email]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      data: group
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Update group
 */
const updateGroup = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, is_archived } = req.body;

    const result = await query(
      `UPDATE groups 
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           is_archived = COALESCE($3, is_archived)
       WHERE id = $4 AND created_by = $5
       RETURNING *`,
      [name, description, is_archived, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Group not found or unauthorized'
      });
    }

    res.json({
      success: true,
      message: 'Group updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete group
 */
const deleteGroup = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM groups WHERE id = $1 AND created_by = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Group not found or unauthorized'
      });
    }

    res.json({
      success: true,
      message: 'Group deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get group members
 */
const getGroupMembers = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT gm.*, u.full_name as user_full_name
       FROM group_members gm
       LEFT JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = $1
       ORDER BY gm.joined_at ASC`,
      [id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add member to group
 */
const addGroupMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    if (name.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name must be less than 100 characters'
      });
    }

    // Check if email already exists in group
    const existing = await query(
      'SELECT id FROM group_members WHERE group_id = $1 AND email = $2',
      [id, email]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Member with this email already exists in the group'
      });
    }

    // Check if user exists with this email
    const userResult = await query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    const userId = userResult.rows.length > 0 ? userResult.rows[0].id : null;

    const result = await query(
      `INSERT INTO group_members (group_id, user_id, name, email)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, userId, name, email]
    );

    // Send notification to the added member if they're a registered user (async)
    if (userId) {
      const groupResult = await query('SELECT name FROM groups WHERE id = $1', [id]);
      createGroupNotification(userId, groupResult.rows[0].name, 'added')
        .catch(err => console.error('Failed to send member added notification:', err.message));
    }

    res.status(201).json({
      success: true,
      message: 'Member added successfully',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update group member
 */
const updateGroupMember = async (req, res, next) => {
  try {
    const { id, memberId } = req.params;
    const { name, nickname } = req.body;

    const result = await query(
      `UPDATE group_members 
       SET name = COALESCE($1, name),
           nickname = COALESCE($2, nickname)
       WHERE id = $3 AND group_id = $4
       RETURNING *`,
      [name, nickname, memberId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    res.json({
      success: true,
      message: 'Member updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove member from group
 */
const removeGroupMember = async (req, res, next) => {
  try {
    const { id, memberId } = req.params;

    // First check permissions and get the member to delete
    const memberCheck = await query(
      `SELECT gm.id, gm.user_id, g.created_by 
       FROM group_members gm
       JOIN groups g ON g.id = gm.group_id
       WHERE gm.id = $1 AND gm.group_id = $2`,
      [memberId, id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    const { user_id, created_by } = memberCheck.rows[0];

    // Only allow deletion if:
    // 1. The user is removing themselves (leaving)
    // 2. The user is the group creator removing someone else
    if (user_id !== req.user.id && created_by !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to remove this member'
      });
    }

    const result = await query(
      'DELETE FROM group_members WHERE id = $1 AND group_id = $2 RETURNING id',
      [memberId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Failed to remove member'
      });
    }

    res.json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get group expenses with pagination
 */
const getGroupExpenses = async (req, res, next) => {
  try {
    const { id } = req.params;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      'SELECT COUNT(*) FROM group_expenses WHERE group_id = $1',
      [id]
    );
    const totalItems = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalItems / limit);

    // Get paginated data
    const result = await query(
      `SELECT ge.*, 
              gm.name as paid_by_name,
              c.name as category_name,
              c.icon as category_icon,
              c.color as category_color
       FROM group_expenses ge
       JOIN group_members gm ON gm.id = ge.paid_by_member_id
       LEFT JOIN categories c ON c.id = ge.category_id
       WHERE ge.group_id = $1
       ORDER BY ge.date DESC, ge.created_at DESC
       LIMIT $2 OFFSET $3`,
      [id, limit, offset]
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get expense splits
 */
const getExpenseSplits = async (req, res, next) => {
  try {
    const { expenseId } = req.params;

    const result = await query(
      `SELECT ges.*, gm.name as member_name
       FROM group_expense_splits ges
       JOIN group_members gm ON gm.id = ges.member_id
       WHERE ges.expense_id = $1
       ORDER BY ges.amount DESC`,
      [expenseId]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create group expense
 */
const createGroupExpense = async (req, res, next) => {
  const client = await getClient();

  try {
    const { id } = req.params;
    const { description, amount, paid_by_member_id, split_type, splits, date, record_in_personal, bank_account_id, receipt_details, category_id } = req.body;
    console.log('🔍 RAW BODY:', JSON.stringify(req.body, null, 2));
    console.log('🔍 splits after destructure:', splits, typeof splits, Array.isArray(splits));

    if (!description || !amount || !paid_by_member_id) {
      return res.status(400).json({
        success: false,
        message: 'Description, amount, and paid_by_member_id are required'
      });
    }

    if (isNaN(amount) || amount <= 0 || amount > 999999999) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount'
      });
    }

    if (description.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Description must be less than 500 characters'
      });
    }

    await client.query('BEGIN');

    // Create expense
    const expenseResult = await client.query(
      `INSERT INTO group_expenses (group_id, description, amount, paid_by_member_id, split_type, date, created_by, receipt_details, category_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [id, description, amount, paid_by_member_id, split_type || 'equal', date || new Date().toISOString().split('T')[0], req.user.id, receipt_details ? JSON.stringify(receipt_details) : null, category_id || null]
    );

    const expense = expenseResult.rows[0];

    // Debug logging
    console.log('✅ Created expense:', {
      id: expense.id,
      description: expense.description,
      amount: expense.amount,
      splitType: expense.split_type
    });
    console.log('📋 Received splits:', splits, 'Type:', typeof splits, 'Is Array:', Array.isArray(splits));

    // CRITICAL: Always create splits
    if (!Array.isArray(splits) || splits.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Splits are required! Please provide an array of splits.'
      });
    }

    // Validate splits sum to expense amount (with small tolerance for rounding)
    const splitsTotal = splits.reduce((sum, split) => sum + parseFloat(split.amount), 0);
    const expenseAmount = parseFloat(expense.amount);
    if (Math.abs(splitsTotal - expenseAmount) > 0.02) {
      console.error('❌ Splits sum mismatch:', {
        splitsTotal,
        expenseAmount,
        difference: splitsTotal - expenseAmount
      });
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Splits total (₹${splitsTotal.toFixed(2)}) must equal expense amount (₹${expenseAmount.toFixed(2)})`
      });
    }

    // Create splits
    for (const split of splits) {
      console.log('💾 Creating split:', {
        expense_id: expense.id,
        member_id: split.memberId || split.member_id,
        amount: split.amount
      });

      await client.query(
        `INSERT INTO group_expense_splits (expense_id, member_id, amount)
         VALUES ($1, $2, $3)`,
        [expense.id, split.memberId || split.member_id, split.amount]
      );
    }

    console.log('✅ All splits created successfully');

    // Create personal expense if requested
    if (record_in_personal) {
      // Get the user_id of the member who paid
      const memberResult = await client.query(
        'SELECT user_id FROM group_members WHERE id = $1',
        [paid_by_member_id]
      );

      const payerUserId = memberResult.rows[0]?.user_id;

      // Only create personal expense if the payer is a registered user
      if (payerUserId) {
        // Append "(Group Expense)" to description to differentiate from personal expenses
        const personalExpenseDescription = `${description} - (Group Expense)`;

        await client.query(
          `INSERT INTO expenses (user_id, amount, description, date, bank_account_id, group_expense_id, category_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [payerUserId, amount, personalExpenseDescription, date || new Date().toISOString().split('T')[0], bank_account_id || null, expense.id, category_id || null]
        );
        // Note: Bank account balance is automatically updated by the database trigger
        // Note: group_expense_id will cause this expense to be auto-deleted if the group expense is deleted
      }
    }

    await client.query('COMMIT');

    // Notify all group members about new expense (in parallel)
    const groupResult = await query('SELECT name FROM groups WHERE id = $1', [id]);
    const membersResult = await query(
      'SELECT user_id FROM group_members WHERE group_id = $1 AND user_id IS NOT NULL AND user_id != $2',
      [id, req.user.id]
    );

    const groupName = groupResult.rows[0]?.name;
    console.log(`📢 Notifying ${membersResult.rows.length} members about new expense in group "${groupName}"`);

    // Send notifications in parallel (don't wait for completion)
    const notificationPromises = membersResult.rows.map(member =>
      createGroupNotification(member.user_id, groupName, 'expense_added', amount)
        .then(() => console.log(`✅ Notification sent to user ${member.user_id}`))
        .catch(err => console.error(`❌ Failed to notify user ${member.user_id}:`, err.message))
    );

    // Don't wait for notifications to complete
    Promise.all(notificationPromises).catch(() => { });

    res.status(201).json({
      success: true,
      message: 'Group expense created successfully',
      data: expense
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Update group expense
 */
const updateGroupExpense = async (req, res, next) => {
  const client = await getClient();

  try {
    const { id, expenseId } = req.params;
    const { description, amount, date, paid_by_member_id, split_type, splits, category_id } = req.body;

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE group_expenses 
       SET description = COALESCE($1, description),
           amount = COALESCE($2, amount),
           date = COALESCE($3, date),
           paid_by_member_id = COALESCE($4, paid_by_member_id),
           split_type = COALESCE($5, split_type),
           category_id = COALESCE($9, category_id)
       WHERE id = $6 AND group_id = $7 AND created_by = $8
       RETURNING *`,
      [description, amount, date, paid_by_member_id, split_type, expenseId, id, req.user.id, category_id]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Group expense not found or unauthorized'
      });
    }

    // Update splits if provided
    if (splits && splits.length > 0) {
      // Delete existing splits
      await client.query(
        'DELETE FROM group_expense_splits WHERE expense_id = $1',
        [expenseId]
      );

      // Insert new splits
      for (const split of splits) {
        await client.query(
          `INSERT INTO group_expense_splits (expense_id, member_id, amount)
           VALUES ($1, $2, $3)`,
          [expenseId, split.member_id, split.amount]
        );
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Group expense updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Delete group expense
 * Automatically cascades to:
 * - group_expense_splits (via database CASCADE)
 * - personal expenses (via group_expense_id CASCADE)
 */
const deleteGroupExpense = async (req, res, next) => {
  const client = await getClient();

  try {
    const { id, expenseId } = req.params;

    await client.query('BEGIN');

    // Check if expense exists and user is authorized
    const checkResult = await client.query(
      'SELECT id FROM group_expenses WHERE id = $1 AND group_id = $2 AND created_by = $3',
      [expenseId, id, req.user.id]
    );

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Group expense not found or unauthorized'
      });
    }

    // Delete notifications related to this group expense
    // Note: We can't specifically identify which notifications are for this expense,
    // so we don't delete them to avoid removing unrelated notifications

    // Delete the expense
    // CASCADE will automatically delete:
    // - group_expense_splits (via expense_id reference)
    // - personal expenses (via group_expense_id reference)
    await client.query(
      'DELETE FROM group_expenses WHERE id = $1',
      [expenseId]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Group expense deleted successfully'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};


/**
 * Get group balances
 */
const getGroupBalances = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'SELECT * FROM get_group_balances($1)',
      [id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get group settlements with pagination
 */
const getGroupSettlements = async (req, res, next) => {
  try {
    const { id } = req.params;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      'SELECT COUNT(*) FROM group_settlements WHERE group_id = $1',
      [id]
    );
    const totalItems = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalItems / limit);

    // Get paginated data
    const result = await query(
      `SELECT gs.*, 
              gm1.name as paid_by_name,
              gm2.name as paid_to_name
       FROM group_settlements gs
       JOIN group_members gm1 ON gm1.id = gs.paid_by_member_id
       JOIN group_members gm2 ON gm2.id = gs.paid_to_member_id
       WHERE gs.group_id = $1
       ORDER BY gs.created_at DESC
       LIMIT $2 OFFSET $3`,
      [id, limit, offset]
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create settlement
 */
const createSettlement = async (req, res, next) => {
  const client = await getClient();

  try {
    const { id } = req.params;
    const { paid_by_member_id, paid_to_member_id, amount, note, record_in_personal } = req.body;

    if (!paid_by_member_id || !paid_to_member_id || !amount) {
      return res.status(400).json({
        success: false,
        message: 'paid_by_member_id, paid_to_member_id, and amount are required'
      });
    }

    if (isNaN(amount) || amount <= 0 || amount > 999999999) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount'
      });
    }

    if (note && note.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Note must be less than 500 characters'
      });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO group_settlements (group_id, paid_by_member_id, paid_to_member_id, amount, note, record_in_personal)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, paid_by_member_id, paid_to_member_id, amount, note || null, record_in_personal || false]
    );

    // Create personal expense if requested
    if (record_in_personal) {
      // Get the user_id of the member who paid and the name of the member who received
      const payerResult = await client.query(
        'SELECT user_id FROM group_members WHERE id = $1',
        [paid_by_member_id]
      );

      const recipientResult = await client.query(
        'SELECT name, email FROM group_members WHERE id = $1',
        [paid_to_member_id]
      );

      const payerUserId = payerResult.rows[0]?.user_id;
      const recipient = recipientResult.rows[0];
      const recipientName = recipient?.name || recipient?.email || 'Unknown';

      // Only create personal expense if the payer is a registered user
      if (payerUserId) {
        const settlementDescription = note
          ? `Settlement with ${recipientName} - ${note}`
          : `Settlement with ${recipientName}`;

        await client.query(
          `INSERT INTO expenses (user_id, amount, description, date)
           VALUES ($1, $2, $3, $4)`,
          [payerUserId, amount, settlementDescription, new Date().toISOString().split('T')[0]]
        );
      }
    }

    await client.query('COMMIT');

    // Notify involved members about settlement (in parallel)
    const groupResult = await client.query('SELECT name FROM groups WHERE id = $1', [id]);
    const payerResult = await client.query('SELECT user_id FROM group_members WHERE id = $1', [paid_by_member_id]);
    const recipientResult = await client.query('SELECT user_id FROM group_members WHERE id = $1', [paid_to_member_id]);

    const groupName = groupResult.rows[0]?.name;
    const notificationPromises = [];

    if (payerResult.rows[0]?.user_id) {
      notificationPromises.push(
        createGroupNotification(payerResult.rows[0].user_id, groupName, 'settled', amount)
          .catch(err => console.error(`Failed to notify payer:`, err.message))
      );
    }
    if (recipientResult.rows[0]?.user_id) {
      notificationPromises.push(
        createGroupNotification(recipientResult.rows[0].user_id, groupName, 'settled', amount)
          .catch(err => console.error(`Failed to notify recipient:`, err.message))
      );
    }

    // Don't wait for notifications
    Promise.all(notificationPromises).catch(() => { });

    res.status(201).json({
      success: true,
      message: 'Settlement created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Delete settlement
 */
const deleteSettlement = async (req, res, next) => {
  try {
    const { id, settlementId } = req.params;

    const result = await query(
      'DELETE FROM group_settlements WHERE id = $1 AND group_id = $2 RETURNING id',
      [settlementId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Settlement not found'
      });
    }

    res.json({
      success: true,
      message: 'Settlement deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Join group via invite code
 */
const joinGroupByInvite = async (req, res, next) => {
  const client = await getClient();

  try {
    const { inviteCode } = req.params;

    await client.query('BEGIN');

    // Find group by invite code
    const groupResult = await client.query(
      'SELECT * FROM groups WHERE invite_code = $1',
      [inviteCode]
    );

    if (groupResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Invalid invite code'
      });
    }

    const group = groupResult.rows[0];

    // Get user details
    const userResult = await client.query(
      'SELECT full_name, email FROM users WHERE id = $1',
      [req.user.id]
    );

    const userEmail = userResult.rows[0].email;

    // Check if already a member by user_id OR email
    const existingMember = await client.query(
      'SELECT id, user_id FROM group_members WHERE group_id = $1 AND (user_id = $2 OR email = $3)',
      [group.id, req.user.id, userEmail]
    );

    if (existingMember.rows.length > 0) {
      const member = existingMember.rows[0];

      // If member exists but user_id is null, update it
      if (!member.user_id) {
        await client.query(
          'UPDATE group_members SET user_id = $1 WHERE id = $2',
          [req.user.id, member.id]
        );

        await client.query('COMMIT');

        return res.json({
          success: true,
          message: 'Successfully linked your account to existing member',
          data: group
        });
      }

      await client.query('ROLLBACK');
      return res.status(409).json({
        success: false,
        message: 'You are already a member of this group'
      });
    }

    // Add as new member
    await client.query(
      `INSERT INTO group_members (group_id, user_id, name, email)
       VALUES ($1, $2, $3, $4)`,
      [group.id, req.user.id, userResult.rows[0].full_name, userEmail]
    );

    await client.query('COMMIT');

    // Notify user about joining group (async)
    createGroupNotification(req.user.id, group.name, 'added')
      .catch(err => console.error('Failed to send join notification:', err.message));

    res.json({
      success: true,
      message: 'Successfully joined group',
      data: group
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Get aggregated expense splits by member (for analytics)
 * Returns total amount owed by each member based on expense splits
 */
const getGroupExpenseSplitsSummary = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT 
        ges.member_id,
        gm.name,
        gm.email,
        SUM(ges.amount) as total_owed
       FROM group_expense_splits ges
       JOIN group_expenses ge ON ge.id = ges.expense_id
       JOIN group_members gm ON gm.id = ges.member_id
       WHERE ge.group_id = $1
       GROUP BY ges.member_id, gm.name, gm.email
       ORDER BY total_owed DESC`,
      [id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Debug endpoint: Get group debug info
 * Shows all members, balances, and checks for duplicates
 */
const getGroupDebugInfo = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get all members
    const membersResult = await query(
      `SELECT id, user_id, name, email, joined_at
       FROM group_members
       WHERE group_id = $1
       ORDER BY joined_at`,
      [id]
    );

    // Get balances
    const balancesResult = await query(
      'SELECT * FROM get_group_balances($1)',
      [id]
    );

    // Check for duplicate user_ids
    const duplicatesResult = await query(
      `SELECT user_id, COUNT(*) as count
       FROM group_members
       WHERE group_id = $1 AND user_id IS NOT NULL
       GROUP BY user_id
       HAVING COUNT(*) > 1`,
      [id]
    );

    // Calculate sum of balances (should be 0)
    const sumResult = await query(
      'SELECT SUM(balance) as total FROM get_group_balances($1)',
      [id]
    );

    // Get all expenses
    const expensesResult = await query(
      `SELECT ge.id, ge.description, ge.amount, ge.split_type, ge.date,
              gm.name as paid_by_name
       FROM group_expenses ge
       JOIN group_members gm ON gm.id = ge.paid_by_member_id
       WHERE ge.group_id = $1
       ORDER BY ge.date DESC`,
      [id]
    );

    // Get all expense splits
    const splitsResult = await query(
      `SELECT ge.description as expense_desc, ge.amount as total_amount,
              gm.name as member_name, ges.amount as owed_amount
       FROM group_expense_splits ges
       JOIN group_expenses ge ON ge.id = ges.expense_id
       JOIN group_members gm ON gm.id = ges.member_id
       WHERE ge.group_id = $1
       ORDER BY ge.date DESC, gm.name`,
      [id]
    );

    // Calculate detailed breakdown
    const breakdownResult = await query(
      `SELECT 
        gm.name,
        COALESCE(SUM(CASE WHEN ge.paid_by_member_id = gm.id THEN ge.amount ELSE 0 END), 0) as total_paid,
        COALESCE(SUM(ges.amount), 0) as total_owed
       FROM group_members gm
       LEFT JOIN group_expenses ge ON ge.group_id = gm.group_id
       LEFT JOIN group_expense_splits ges ON ges.member_id = gm.id
       WHERE gm.group_id = $1
       GROUP BY gm.id, gm.name`,
      [id]
    );

    res.json({
      success: true,
      data: {
        members: membersResult.rows,
        balances: balancesResult.rows,
        duplicates: duplicatesResult.rows,
        balanceSum: Number(sumResult.rows[0]?.total || 0),
        isValid: Math.abs(Number(sumResult.rows[0]?.total || 0)) < 0.01,
        expenses: expensesResult.rows,
        splits: splitsResult.rows,
        breakdown: breakdownResult.rows
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Repair endpoint: Fix missing expense splits
 * Finds expenses with no splits and creates them based on split_type
 */
const repairGroupExpenseSplits = async (req, res, next) => {
  try {
    const { id } = req.params;

    const client = await getClient();
    try {
      await client.query('BEGIN');

      // Find all members in the group
      const membersResult = await client.query(
        'SELECT id FROM group_members WHERE group_id = $1',
        [id]
      );
      const members = membersResult.rows;

      // Find expenses with missing or incomplete splits
      const expensesWithoutSplitsResult = await client.query(
        `SELECT ge.id, ge.amount, ge.split_type
         FROM group_expenses ge
         LEFT JOIN group_expense_splits ges ON ges.expense_id = ge.id
         WHERE ge.group_id = $1
         GROUP BY ge.id, ge.amount, ge.split_type
         HAVING COUNT(ges.id) < $2`,
        [id, members.length]
      );

      let repairedCount = 0;

      for (const expense of expensesWithoutSplitsResult.rows) {
        // Delete existing splits for this expense (if any partial splits exist)
        await client.query(
          'DELETE FROM group_expense_splits WHERE expense_id = $1',
          [expense.id]
        );

        // Create new splits based on split_type
        if (expense.split_type === 'equal') {
          const splitAmount = (parseFloat(expense.amount) / members.length).toFixed(2);

          for (const member of members) {
            await client.query(
              'INSERT INTO group_expense_splits (expense_id, member_id, amount) VALUES ($1, $2, $3)',
              [expense.id, member.id, splitAmount]
            );
          }
          repairedCount++;
        }
        // For unequal/percentage splits without data, we can't auto-repair
        // Those would need manual intervention
      }

      await client.query('COMMIT');

      res.json({
        success: true,
        message: `Repaired ${repairedCount} expenses`,
        data: {
          repairedCount,
          totalChecked: expensesWithoutSplitsResult.rows.length
        }
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGroups,
  getGroup,
  createGroup,
  updateGroup,
  deleteGroup,
  getGroupMembers,
  addGroupMember,
  updateGroupMember,
  removeGroupMember,
  getGroupExpenses,
  getExpenseSplits,
  getGroupExpenseSplitsSummary,
  createGroupExpense,
  updateGroupExpense,
  deleteGroupExpense,
  getGroupBalances,
  getGroupSettlements,
  createSettlement,
  deleteSettlement,
  joinGroupByInvite,
  getGroupDebugInfo,
  repairGroupExpenseSplits
};
