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

const getDashboardStats = asyncHandler(async (req, res) => {
  const [users, expenses, groups, revenue] = await Promise.all([
    query('SELECT COUNT(*) as total, COUNT(CASE WHEN created_at > NOW() - INTERVAL \'30 days\' THEN 1 END) as new FROM users'),
    query('SELECT COUNT(*) as total, SUM(amount) as total_amount FROM expenses'),
    query('SELECT COUNT(*) as total FROM groups'),
    query(`SELECT 
      COUNT(CASE WHEN p.plan = 'pro' THEN 1 END) as pro_users,
      COUNT(CASE WHEN p.plan = 'premium' THEN 1 END) as premium_users,
      COUNT(CASE WHEN p.plan = 'family' THEN 1 END) as family_users
      FROM profiles p`)
  ]);

  const stats = {
    users: {
      total: parseInt(users.rows[0].total),
      new: parseInt(users.rows[0].new)
    },
    expenses: {
      total: parseInt(expenses.rows[0].total),
      totalAmount: parseFloat(expenses.rows[0].total_amount || 0)
    },
    groups: {
      total: parseInt(groups.rows[0].total)
    },
    revenue: {
      pro: parseInt(revenue.rows[0].pro_users) * 9.99,
      premium: parseInt(revenue.rows[0].premium_users) * 19.99,
      family: parseInt(revenue.rows[0].family_users) * 29.99
    }
  };

  stats.revenue.total = stats.revenue.pro + stats.revenue.premium + stats.revenue.family;

  return res.status(200).json(new ApiResponse(200, stats, 'Dashboard stats fetched'));
});

const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search = '', plan = '', status = '' } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE 1=1';
  const params = [];
  let paramCount = 1;

  if (search) {
    whereClause += ` AND (u.email ILIKE $${paramCount} OR u.full_name ILIKE $${paramCount})`;
    params.push(`%${search}%`);
    paramCount++;
  }

  if (plan) {
    whereClause += ` AND p.plan = $${paramCount}`;
    params.push(plan);
    paramCount++;
  }

  if (status) {
    whereClause += ` AND u.status = $${paramCount}`;
    params.push(status);
    paramCount++;
  }

  const countResult = await query(
    `SELECT COUNT(*) FROM users u LEFT JOIN profiles p ON p.id = u.id ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const result = await query(
    `SELECT u.id, u.email, u.full_name, u.created_at, u.is_admin, u.status,
            p.plan, p.role,
            COUNT(DISTINCT e.id) as expense_count
     FROM users u
     LEFT JOIN profiles p ON p.id = u.id
     LEFT JOIN expenses e ON e.user_id = u.id
     ${whereClause}
     GROUP BY u.id, p.plan, p.role
     ORDER BY u.created_at DESC
     LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
    params
  );

  return res.status(200).json(new ApiResponse(200, {
    users: result.rows,
    total: parseInt(countResult.rows[0].count),
    page: parseInt(page),
    limit: parseInt(limit)
  }, 'Users fetched'));
});

const updateUserPlan = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { plan } = req.body;

  if (!['free', 'pro', 'premium', 'family'].includes(plan)) {
    throw new ApiError(400, 'Invalid plan');
  }

  await query('UPDATE profiles SET plan = $1 WHERE id = $2', [plan, userId]);

  await logAdminActivity(
    req.user.id,
    'UPDATE_USER_PLAN',
    userId,
    { plan },
    req.ip
  );

  return res.status(200).json(new ApiResponse(200, null, 'User plan updated'));
});

const toggleUserAdmin = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const result = await query(
    'UPDATE users SET is_admin = NOT is_admin WHERE id = $1 RETURNING is_admin',
    [userId]
  );

  await logAdminActivity(
    req.user.id,
    'TOGGLE_ADMIN',
    userId,
    { is_admin: result.rows[0].is_admin },
    req.ip
  );

  return res.status(200).json(new ApiResponse(200, { is_admin: result.rows[0].is_admin }, 'Admin status updated'));
});

const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (userId === req.user.id) {
    throw new ApiError(400, 'Cannot delete your own account');
  }

  await query('DELETE FROM users WHERE id = $1', [userId]);

  await logAdminActivity(
    req.user.id,
    'DELETE_USER',
    userId,
    {},
    req.ip
  );

  return res.status(200).json(new ApiResponse(200, null, 'User deleted'));
});

const getActivityLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, userId = '', action = '' } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE 1=1';
  const params = [];
  let paramCount = 1;

  if (userId) {
    whereClause += ` AND a.user_id = $${paramCount}`;
    params.push(userId);
    paramCount++;
  }

  if (action) {
    whereClause += ` AND a.action = $${paramCount}`;
    params.push(action);
    paramCount++;
  }

  params.push(limit, offset);
  const result = await query(
    `SELECT a.*, u.email as user_email, u.full_name as user_name
     FROM activity_logs a
     LEFT JOIN users u ON u.id = a.user_id
     ${whereClause}
     ORDER BY a.created_at DESC
     LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
    params
  );

  const countResult = await query(
    `SELECT COUNT(*) FROM activity_logs a ${whereClause}`,
    params.slice(0, -2)
  );

  return res.status(200).json(new ApiResponse(200, {
    logs: result.rows,
    total: parseInt(countResult.rows[0].count),
    page: parseInt(page),
    limit: parseInt(limit)
  }, 'Activity logs fetched'));
});

const getSystemHealth = asyncHandler(async (req, res) => {
  const [dbSize, tableStats] = await Promise.all([
    query('SELECT pg_database_size(current_database()) as size'),
    query(`SELECT 
      (SELECT COUNT(*) FROM users) as users,
      (SELECT COUNT(*) FROM expenses) as expenses,
      (SELECT COUNT(*) FROM groups) as groups,
      (SELECT COUNT(*) FROM refresh_tokens WHERE expires_at > NOW()) as active_tokens`)
  ]);

  const health = {
    database: {
      size: parseInt(dbSize.rows[0].size),
      sizeFormatted: (parseInt(dbSize.rows[0].size) / 1024 / 1024).toFixed(2) + ' MB'
    },
    tables: tableStats.rows[0],
    uptime: process.uptime(),
    memory: process.memoryUsage()
  };

  return res.status(200).json(new ApiResponse(200, health, 'System health fetched'));
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body;

  if (!['active', 'inactive', 'blocked'].includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }

  await query('UPDATE users SET status = $1 WHERE id = $2', [status, userId]);

  await logAdminActivity(
    req.user.id,
    'UPDATE_USER_STATUS',
    userId,
    { status },
    req.ip
  );

  return res.status(200).json(new ApiResponse(200, null, 'User status updated'));
});

const getAiLogs = asyncHandler(async (req, res) => {
  const result = await query(
    `SELECT a.*, u.full_name as user_name, u.email as user_email 
     FROM ai_usage_logs a
     LEFT JOIN users u ON u.id = a.user_id
     ORDER BY a.created_at DESC
     LIMIT 100`
  );
  return res.status(200).json(new ApiResponse(200, result.rows, 'AI logs fetched'));
});

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserPlan,
  updateUserStatus,
  toggleUserAdmin,
  deleteUser,
  getActivityLogs,
  getSystemHealth,
  getAiLogs
};
