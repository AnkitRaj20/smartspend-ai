const bcrypt = require("bcrypt");
const { query, getClient } = require("../config/database");
const { generateTokens, verifyRefreshToken } = require("../config/auth");
const {
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require("../services/emailService");
const asyncHandler = require("../utils/asyncHandler.util");
const  ApiResponse  = require("../utils/ApiResponse.util");
const  ApiError  = require("../utils/ApiError.util");

/**
 * Register a new user
 */
const register = async (req, res, next) => {
  const client = await getClient();

  try {
    const { email, password, fullName } = req.body;

    // Validation
    if (!email || !password || !fullName) {
      return res.status(400).json({
        success: false,
        message: "Email, password, and full name are required",
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    if (fullName.length < 2 || fullName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Full name must be between 2 and 100 characters",
      });
    }

    // Check if user already exists
    const existingUser = await query("SELECT id FROM users WHERE email = $1", [
      email.toLowerCase(),
    ]);

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Begin transaction
    await client.query("BEGIN");

    // Create user
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, full_name, email_verified)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, full_name, created_at`,
      [email.toLowerCase(), passwordHash, fullName, false],
    );

    const user = userResult.rows[0];

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Extract device info
    const deviceInfo = req.headers['user-agent'] || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress;

    // Store refresh token with metadata (30 days)
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await client.query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at, device_info, ip_address, last_used_at) 
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [user.id, refreshToken, expiresAt, deviceInfo, ipAddress],
    );

    await client.query("COMMIT");

    // Generate email verification token
    const tokenResult = await query(
      "SELECT generate_verification_token($1) as token",
      [user.id],
    );
    const verificationToken = tokenResult.rows[0].token;

    // Send verification email (async, don't wait)
    sendVerificationEmail(user.email, fullName, verificationToken).catch(
      (err) => console.error("Failed to send verification email:", err),
    );

    // Send welcome email (async, don't wait)
    sendWelcomeEmail(user.email, fullName).catch((err) =>
      console.error("Failed to send welcome email:", err),
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          createdAt: user.created_at,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user
    const result = await query(
      "SELECT id, email, password_hash, full_name FROM users WHERE email = $1",
      [email.toLowerCase()],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Extract device info
    const deviceInfo = req.headers['user-agent'] || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress;

    // Store refresh token with metadata (30 days)
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at, device_info, ip_address, last_used_at) 
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [user.id, refreshToken, expiresAt, deviceInfo, ipAddress],
    );

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 */
const refreshToken = async (req, res, next) => {
  const client = await getClient();
  
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    // Verify JWT signature first
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: error.message,
        code: 'INVALID_REFRESH_TOKEN'
      });
    }

    await client.query('BEGIN');

    // Verify token exists in database and is not revoked
    const result = await client.query(
      `SELECT rt.id, rt.user_id, rt.revoked, rt.expires_at, u.email 
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token = $1 AND rt.expires_at > NOW()`,
      [refreshToken],
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(401).json({
        success: false,
        message: "Refresh token not found or expired",
        code: 'INVALID_REFRESH_TOKEN'
      });
    }

    const tokenData = result.rows[0];

    // Check if token is revoked
    if (tokenData.revoked) {
      // Revoke all tokens for this user (potential token theft)
      await client.query(
        'UPDATE refresh_tokens SET revoked = true WHERE user_id = $1',
        [tokenData.user_id]
      );
      await client.query('COMMIT');
      
      return res.status(401).json({
        success: false,
        message: "Refresh token has been revoked. Please login again.",
        code: 'TOKEN_REVOKED'
      });
    }

    // Check if token is close to expiry (less than 7 days) - extend it
    const daysUntilExpiry = (new Date(tokenData.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    const shouldExtendToken = daysUntilExpiry < 7;

    const { generateAccessToken, generateTokens } = require("../config/auth");
    
    let newAccessToken = generateAccessToken(tokenData.user_id, tokenData.email);
    let newRefreshToken = refreshToken;

    if (shouldExtendToken) {
      // Generate new tokens
      const tokens = generateTokens(tokenData.user_id, tokenData.email);
      newAccessToken = tokens.accessToken;
      newRefreshToken = tokens.refreshToken;

      // Extract device info
      const deviceInfo = req.headers['user-agent'] || 'Unknown';
      const ipAddress = req.ip || req.connection.remoteAddress;

      // Store new refresh token (30 days from now)
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await client.query(
        `INSERT INTO refresh_tokens (user_id, token, expires_at, device_info, ip_address, last_used_at) 
         VALUES ($1, $2, $3, $4, $5, NOW())`,
        [tokenData.user_id, newRefreshToken, expiresAt, deviceInfo, ipAddress],
      );

      // Update last_used_at for old token before revoking
      await client.query(
        'UPDATE refresh_tokens SET last_used_at = NOW(), revoked = true WHERE token = $1',
        [refreshToken]
      );
    } else {
      // Just update last_used_at for the current valid token
      await client.query(
        'UPDATE refresh_tokens SET last_used_at = NOW() WHERE token = $1',
        [refreshToken]
      );
    }

    // Cleanup old expired/revoked tokens for this user
    await client.query(
      `DELETE FROM refresh_tokens 
       WHERE user_id = $1 AND (expires_at < NOW() OR (revoked = true AND created_at < NOW() - INTERVAL '1 day'))`,
      [tokenData.user_id]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Logout user (invalidate refresh token)
 */
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Revoke the specific refresh token
      await query(
        'UPDATE refresh_tokens SET revoked = true WHERE token = $1',
        [refreshToken]
      );
    }

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout from all devices (revoke all refresh tokens)
 */
const logoutAll = async (req, res, next) => {
  try {
    await query(
      'UPDATE refresh_tokens SET revoked = true WHERE user_id = $1',
      [req.user.id]
    );

    res.json({
      success: true,
      message: "Logged out from all devices successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
const getCurrentUser = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.email, u.full_name, u.email_verified, u.created_at, u.is_admin, u.status,
              p.role, p.plan
       FROM users u
       LEFT JOIN profiles p ON p.id = u.id
       WHERE u.id = $1`,
      [req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = result.rows[0];

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        emailVerified: user.email_verified,
        role: user.role,
        plan: user.plan,
        isAdmin: user.is_admin,
        status: user.status,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = asyncHandler(async (req, res) => {
  const { fullName } = req.body;

  if (!fullName) {
    throw new ApiError(400, "Full name is required");
  }

  const result = await query(
    "UPDATE users SET full_name = $1 WHERE id = $2 RETURNING *",
    [fullName, req.user.id],
  );

  const data = {
    id: result.rows[0].id,
    email: result.rows[0].email,
    fullName: result.rows[0].full_name,
  }

  return res
    .status(200)
    .json(new ApiResponse(200, data, "Profile updated succussfully"));
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, "Current password and new password are required");
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters long");
  }

  const result = await query(
    "SELECT password_hash FROM users WHERE id = $1",
    [req.user.id]
  );

  if (result.rows.length === 0) {
    throw new ApiError(404, "User not found");
  }

  const isValidPassword = await bcrypt.compare(currentPassword, result.rows[0].password_hash);

  if (!isValidPassword) {
    throw new ApiError(401, "Current password is incorrect");
  }

  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
  const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

  await query(
    "UPDATE users SET password_hash = $1 WHERE id = $2",
    [newPasswordHash, req.user.id]
  );

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password changed successfully"));
});

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  getCurrentUser,
  updateUser,
  changePassword
};
