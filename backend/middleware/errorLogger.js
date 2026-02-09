const { logError } = require("../config/logger");

/**
 * Error logging middleware
 * This should be added as the last middleware in the Express app
 * to catch and log all unhandled errors
 */
const errorLogger = (err, req, res, next) => {
  // Log the error to database
  logError(err, {
    userId: req.user?.id,
    endpoint: req.originalUrl,
    method: req.method,
    statusCode: err.statusCode || 500,
    userAgent: req.headers["user-agent"],
    ipAddress: req.ip || req.connection.remoteAddress,
  });

  // Pass the error to the next error handler
  next(err);
};

module.exports = { errorLogger };
