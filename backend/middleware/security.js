/**
 * Security middleware for input sanitization and validation
 */

/**
 * Sanitize user input to prevent XSS attacks
 */
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj === 'string') {
      return obj.trim().replace(/[<>]/g, '');
    }
    if (typeof obj === 'object' && obj !== null) {
      Object.keys(obj).forEach(key => {
        obj[key] = sanitize(obj[key]);
      });
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitize(req.body);
  }
  if (req.query) {
    req.query = sanitize(req.query);
  }
  if (req.params) {
    req.params = sanitize(req.params);
  }

  next();
};

/**
 * Validate UUID format for ID parameters
 */
const validateUUID = (req, res, next) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (req.params.id && !uuidRegex.test(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }

  // Also validate other common ID parameters
  const idParams = ['memberId', 'expenseId', 'settlementId', 'categoryId', 'accountId'];
  for (const param of idParams) {
    if (req.params[param] && !uuidRegex.test(req.params[param])) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format'
      });
    }
  }

  next();
};

/**
 * Prevent parameter pollution
 * Only applies to query params, NOT to request body which may have legitimate arrays
 */
const preventParameterPollution = (req, res, next) => {
  const checkPollution = (obj) => {
    if (!obj) return;

    Object.keys(obj).forEach(key => {
      if (Array.isArray(obj[key]) && obj[key].length > 1) {
        // Keep only the first value if multiple values provided
        obj[key] = obj[key][0];
      }
    });
  };

  // CRITICAL: Only check query params, NOT body!
  // Request body can have legitimate arrays (like splits array)
  checkPollution(req.query);
  // DO NOT apply to req.body - removed: checkPollution(req.body);

  next();
};

/**
 * Add security headers to responses
 */
const addSecurityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
};

module.exports = {
  sanitizeInput,
  validateUUID,
  preventParameterPollution,
  addSecurityHeaders
};
