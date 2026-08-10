const { query } = require('../config/database');
const asyncHandler = require('../utils/asyncHandler.util');
const ApiResponse = require('../utils/ApiResponse.util');
const ApiError = require('../utils/ApiError.util');

const logAdminActivity = async (adminId, action, targetUserId, details, ipAddress) => {
  await query(
    'INSERT INTO admin_activity_logs (admin_id, action, target_user_id, details, ip_address) VALUES ($1, $2, $3, $4, $5)',
    [adminId, action, targetUserId, JSON.stringify(details), ipAddress]
  );
};

// Analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;

  const [userGrowth, revenueData, expenseData] = await Promise.all([
    query(`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM users
      WHERE created_at > NOW() - INTERVAL '${parseInt(days)} days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `),
    query(`
      SELECT p.plan, COUNT(*) as count
      FROM profiles p
      JOIN users u ON u.id = p.id
      WHERE u.created_at > NOW() - INTERVAL '${parseInt(days)} days'
      GROUP BY p.plan
    `),
    query(`
      SELECT DATE(date) as date, SUM(amount) as total
      FROM expenses
      WHERE date > NOW() - INTERVAL '${parseInt(days)} days'
      GROUP BY DATE(date)
      ORDER BY date DESC
    `)
  ]);

  return res.status(200).json(new ApiResponse(200, {
    userGrowth: userGrowth.rows,
    revenue: revenueData.rows,
    expenses: expenseData.rows
  }, 'Analytics fetched'));
});

// Announcements
const getAnnouncements = asyncHandler(async (req, res) => {
  const result = await query(`
    SELECT a.*, u.email as created_by_email
    FROM announcements a
    LEFT JOIN users u ON u.id = a.created_by
    ORDER BY a.created_at DESC
  `);

  return res.status(200).json(new ApiResponse(200, result.rows, 'Announcements fetched'));
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, type, targetUsers, expiresAt } = req.body;

  const result = await query(
    `INSERT INTO announcements (title, message, type, target_users, expires_at, created_by)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [title, message, type || 'info', targetUsers || 'all', expiresAt, req.user.id]
  );

  await logAdminActivity(req.user.id, 'CREATE_ANNOUNCEMENT', null, { title }, req.ip);

  return res.status(201).json(new ApiResponse(201, result.rows[0], 'Announcement created'));
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  await query('UPDATE announcements SET is_active = $1 WHERE id = $2', [isActive, id]);

  await logAdminActivity(req.user.id, 'UPDATE_ANNOUNCEMENT', null, { id, isActive }, req.ip);

  return res.status(200).json(new ApiResponse(200, null, 'Announcement updated'));
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query('DELETE FROM announcements WHERE id = $1', [id]);

  await logAdminActivity(req.user.id, 'DELETE_ANNOUNCEMENT', null, { id }, req.ip);

  return res.status(200).json(new ApiResponse(200, null, 'Announcement deleted'));
});

// Error Logs
const getErrorLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const offset = (page - 1) * limit;

  const result = await query(`
    SELECT e.*, u.email as user_email
    FROM error_logs e
    LEFT JOIN users u ON u.id = e.user_id
    ORDER BY e.created_at DESC
    LIMIT $1 OFFSET $2
  `, [limit, offset]);

  const countResult = await query('SELECT COUNT(*) FROM error_logs');

  return res.status(200).json(new ApiResponse(200, {
    logs: result.rows,
    total: parseInt(countResult.rows[0].count),
    page: parseInt(page),
    limit: parseInt(limit)
  }, 'Error logs fetched'));
});

const clearErrorLogs = asyncHandler(async (req, res) => {
  const { days = 30 } = req.body;

  await query(`DELETE FROM error_logs WHERE created_at < NOW() - INTERVAL '${parseInt(days)} days'`);

  await logAdminActivity(req.user.id, 'CLEAR_ERROR_LOGS', null, { days }, req.ip);

  return res.status(200).json(new ApiResponse(200, null, 'Error logs cleared'));
});

// Feature Flags
const getFeatureFlags = asyncHandler(async (req, res) => {
  const result = await query('SELECT * FROM feature_flags ORDER BY created_at DESC');

  return res.status(200).json(new ApiResponse(200, result.rows, 'Feature flags fetched'));
});

const createFeatureFlag = asyncHandler(async (req, res) => {
  const { name, description, isEnabled, targetPlans } = req.body;

  const result = await query(
    `INSERT INTO feature_flags (name, description, is_enabled, target_plans, created_by)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [name, description, isEnabled || false, targetPlans || ['free', 'pro', 'premium', 'family'], req.user.id]
  );

  await logAdminActivity(req.user.id, 'CREATE_FEATURE_FLAG', null, { name }, req.ip);

  return res.status(201).json(new ApiResponse(201, result.rows[0], 'Feature flag created'));
});

const updateFeatureFlag = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isEnabled } = req.body;

  await query('UPDATE feature_flags SET is_enabled = $1 WHERE id = $2', [isEnabled, id]);

  await logAdminActivity(req.user.id, 'UPDATE_FEATURE_FLAG', null, { id, isEnabled }, req.ip);

  return res.status(200).json(new ApiResponse(200, null, 'Feature flag updated'));
});

// Support Tickets
const getSupportTickets = asyncHandler(async (req, res) => {
  const { status = 'all', page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = '';
  const params = [limit, offset];

  if (status !== 'all') {
    whereClause = 'WHERE t.status = $3';
    params.push(status);
  }

  const result = await query(`
    SELECT t.*, u.email as user_email, u.full_name as user_name,
           a.email as assigned_to_email,
           (SELECT COUNT(*) FROM ticket_responses WHERE ticket_id = t.id) as response_count
    FROM support_tickets t
    JOIN users u ON u.id = t.user_id
    LEFT JOIN users a ON a.id = t.assigned_to
    ${whereClause}
    ORDER BY t.created_at DESC
    LIMIT $1 OFFSET $2
  `, params);

  const countResult = await query(`SELECT COUNT(*) FROM support_tickets t ${whereClause}`, params.slice(2));

  return res.status(200).json(new ApiResponse(200, {
    tickets: result.rows,
    total: parseInt(countResult.rows[0].count),
    page: parseInt(page),
    limit: parseInt(limit)
  }, 'Support tickets fetched'));
});

const updateTicketStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, assignedTo } = req.body;

  await query(
    'UPDATE support_tickets SET status = $1, assigned_to = $2 WHERE id = $3',
    [status, assignedTo, id]
  );

  await logAdminActivity(req.user.id, 'UPDATE_TICKET', null, { id, status }, req.ip);

  return res.status(200).json(new ApiResponse(200, null, 'Ticket updated'));
});

const addTicketResponse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  await query(
    'INSERT INTO ticket_responses (ticket_id, user_id, message, is_admin) VALUES ($1, $2, $3, true)',
    [id, req.user.id, message]
  );

  return res.status(201).json(new ApiResponse(201, null, 'Response added'));
});

// Promo Codes
const getPromoCodes = asyncHandler(async (req, res) => {
  const result = await query(`
    SELECT p.*, u.email as created_by_email
    FROM promo_codes p
    LEFT JOIN users u ON u.id = p.created_by
    ORDER BY p.created_at DESC
  `);

  return res.status(200).json(new ApiResponse(200, result.rows, 'Promo codes fetched'));
});

const createPromoCode = asyncHandler(async (req, res) => {
  const { code, discountType, discountValue, maxUses, validUntil, applicablePlans } = req.body;

  const result = await query(
    `INSERT INTO promo_codes (code, discount_type, discount_value, max_uses, valid_until, applicable_plans, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [code.toUpperCase(), discountType, discountValue, maxUses, validUntil, applicablePlans, req.user.id]
  );

  await logAdminActivity(req.user.id, 'CREATE_PROMO_CODE', null, { code }, req.ip);

  return res.status(201).json(new ApiResponse(201, result.rows[0], 'Promo code created'));
});

const togglePromoCode = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query('UPDATE promo_codes SET is_active = NOT is_active WHERE id = $1', [id]);

  await logAdminActivity(req.user.id, 'TOGGLE_PROMO_CODE', null, { id }, req.ip);

  return res.status(200).json(new ApiResponse(200, null, 'Promo code toggled'));
});

// Bulk Actions
const bulkUpdateUsers = asyncHandler(async (req, res) => {
  const { userIds, action, value } = req.body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new ApiError(400, 'User IDs required');
  }

  if (!action || !value) {
    throw new ApiError(400, 'Action and value required');
  }

  let updateQuery = '';
  switch (action) {
    case 'status':
      if (!['active', 'inactive', 'blocked'].includes(value)) {
        throw new ApiError(400, 'Invalid status value');
      }
      updateQuery = 'UPDATE users SET status = $1 WHERE id = ANY($2)';
      break;
    case 'plan':
      if (!['free', 'pro', 'premium', 'family'].includes(value)) {
        throw new ApiError(400, 'Invalid plan value');
      }
      updateQuery = 'UPDATE profiles SET plan = $1 WHERE id = ANY($2)';
      break;
    default:
      throw new ApiError(400, 'Invalid action');
  }

  await query(updateQuery, [value, userIds]);

  await logAdminActivity(req.user.id, 'BULK_UPDATE_USERS', null, { action, value, count: userIds.length }, req.ip);

  return res.status(200).json(new ApiResponse(200, null, `${userIds.length} users updated`));
});

const exportUsers = asyncHandler(async (req, res) => {
  const result = await query(`
    SELECT u.id, u.email, u.full_name, u.status, u.created_at,
           p.plan, p.role,
           COUNT(DISTINCT e.id) as expense_count
    FROM users u
    LEFT JOIN profiles p ON p.id = u.id
    LEFT JOIN expenses e ON e.user_id = u.id
    GROUP BY u.id, p.plan, p.role
    ORDER BY u.created_at DESC
  `);

  await logAdminActivity(req.user.id, 'EXPORT_USERS', null, { count: result.rows.length }, req.ip);

  return res.status(200).json(new ApiResponse(200, result.rows, 'Users exported'));
});

module.exports = {
  getAnalytics,
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getErrorLogs,
  clearErrorLogs,
  getFeatureFlags,
  createFeatureFlag,
  updateFeatureFlag,
  getSupportTickets,
  updateTicketStatus,
  addTicketResponse,
  getPromoCodes,
  createPromoCode,
  togglePromoCode,
  bulkUpdateUsers,
  exportUsers
};
