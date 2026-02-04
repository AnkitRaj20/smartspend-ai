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

  next();
};

/**
 * Prevent parameter pollution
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

  checkPollution(req.query);
  checkPollution(req.body);

  next();
};

module.exports = {
  sanitizeInput,
  validateUUID,
  preventParameterPollution
};
