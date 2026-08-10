const { query } = require('../config/database');

/**
 * Cleanup expired and old revoked refresh tokens
 */
const cleanupExpiredTokens = async () => {
  try {
    const result = await query(`
      DELETE FROM refresh_tokens 
      WHERE expires_at < NOW() 
         OR (revoked = true AND created_at < NOW() - INTERVAL '7 days')
    `);
    
    console.log(`[Token Cleanup] Removed ${result.rowCount} expired/revoked tokens`);
    return result.rowCount;
  } catch (error) {
    console.error('[Token Cleanup] Error:', error.message);
    throw error;
  }
};

/**
 * Get active sessions for a user
 */
const getUserActiveSessions = async (userId) => {
  try {
    const result = await query(`
      SELECT id, device_info, ip_address, created_at, last_used_at
      FROM refresh_tokens
      WHERE user_id = $1 
        AND expires_at > NOW() 
        AND revoked = false
      ORDER BY last_used_at DESC NULLS LAST, created_at DESC
    `, [userId]);
    
    return result.rows;
  } catch (error) {
    console.error('[Token Service] Error getting sessions:', error.message);
    throw error;
  }
};

/**
 * Revoke specific session
 */
const revokeSession = async (userId, tokenId) => {
  try {
    const result = await query(`
      UPDATE refresh_tokens 
      SET revoked = true 
      WHERE id = $1 AND user_id = $2
    `, [tokenId, userId]);
    
    return result.rowCount > 0;
  } catch (error) {
    console.error('[Token Service] Error revoking session:', error.message);
    throw error;
  }
};

/**
 * Update last used timestamp for a token
 */
const updateTokenLastUsed = async (token) => {
  try {
    await query(
      'UPDATE refresh_tokens SET last_used_at = NOW() WHERE token = $1',
      [token]
    );
  } catch (error) {
    console.error('[Token Service] Error updating last used:', error.message);
  }
};

module.exports = {
  cleanupExpiredTokens,
  getUserActiveSessions,
  revokeSession,
  updateTokenLastUsed
};
