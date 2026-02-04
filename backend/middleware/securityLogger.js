/**
 * Security logging middleware
 * Logs suspicious activities and security events
 */

const suspiciousPatterns = [
  /(\.\.|\/etc\/|\/proc\/|\/sys\/)/i, // Path traversal
  /(union|select|insert|update|delete|drop|create|alter|exec|script)/i, // SQL injection attempts
  /(<script|javascript:|onerror=|onload=)/i, // XSS attempts
  /(\.\.\/|\.\.\\)/g, // Directory traversal
];

/**
 * Log security events
 */
const logSecurityEvent = (req, eventType, details) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    eventType,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.headers['user-agent'],
    method: req.method,
    path: req.path,
    userId: req.user?.id,
    details
  };

  console.warn('🔒 SECURITY EVENT:', JSON.stringify(logEntry));
};

/**
 * Check for suspicious patterns in request
 */
const checkSuspiciousPatterns = (req, res, next) => {
  const checkString = (str) => {
    if (typeof str !== 'string') return false;
    return suspiciousPatterns.some(pattern => pattern.test(str));
  };

  const checkObject = (obj, path = '') => {
    if (!obj || typeof obj !== 'object') return false;

    for (const [key, value] of Object.entries(obj)) {
      const currentPath = path ? `${path}.${key}` : key;
      
      if (checkString(key)) {
        logSecurityEvent(req, 'SUSPICIOUS_KEY', { key, path: currentPath });
        return true;
      }

      if (typeof value === 'string' && checkString(value)) {
        logSecurityEvent(req, 'SUSPICIOUS_VALUE', { key, value: value.substring(0, 100), path: currentPath });
        return true;
      }

      if (typeof value === 'object' && checkObject(value, currentPath)) {
        return true;
      }
    }

    return false;
  };

  // Check URL parameters
  if (checkString(req.path)) {
    logSecurityEvent(req, 'SUSPICIOUS_PATH', { path: req.path });
  }

  // Check query parameters
  if (checkObject(req.query)) {
    logSecurityEvent(req, 'SUSPICIOUS_QUERY', {});
  }

  // Check body
  if (req.body && checkObject(req.body)) {
    logSecurityEvent(req, 'SUSPICIOUS_BODY', {});
  }

  next();
};

/**
 * Log failed authentication attempts
 */
const logFailedAuth = (req, reason) => {
  logSecurityEvent(req, 'FAILED_AUTH', { reason });
};

/**
 * Log rate limit violations
 */
const logRateLimitViolation = (req) => {
  logSecurityEvent(req, 'RATE_LIMIT_EXCEEDED', {});
};

module.exports = {
  checkSuspiciousPatterns,
  logSecurityEvent,
  logFailedAuth,
  logRateLimitViolation
};
