const winston = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const path = require("path");
const { query } = require("../config/database");

// Custom format for logs
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json(),
);

// Database transport for error logs
class DatabaseErrorTransport extends winston.Transport {
  constructor(opts) {
    super(opts);
  }

  log(info, callback) {
    setImmediate(() => {
      this.emit("logged", info);
    });

    // Handle async operation properly
    (async () => {
      try {
        if (info.level === "error") {
          console.log("DatabaseErrorTransport: Logging error to database");

          await query(
            `INSERT INTO error_logs (user_id, error_message, stack_trace, endpoint, method, status_code, user_agent, ip_address)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
              info.userId || null,
              info.message,
              info.stack || null,
              info.endpoint || null,
              info.method || null,
              info.statusCode || null,
              info.userAgent || null,
              info.ipAddress || null,
            ],
          );

          console.log("DatabaseErrorTransport: Error logged successfully");
        }
      } catch (error) {
        console.error(
          "DatabaseErrorTransport: Failed to log error to database:",
          error,
        );
        console.error("DatabaseErrorTransport: Error details:", {
          message: error.message,
          stack: error.stack,
        });
      } finally {
        callback();
      }
    })();
  }
}

// Database transport for activity logs
class DatabaseActivityTransport extends winston.Transport {
  constructor(opts) {
    super(opts);
  }

  log(info, callback) {
    setImmediate(() => {
      this.emit("logged", info);
    });

    // Handle async operation properly
    (async () => {
      try {
        if (info.level === "info" && info.activity) {
          console.log(
            "DatabaseActivityTransport: Logging activity to database:",
            {
              userId: info.userId,
              action: info.action,
              resourceType: info.resourceType,
            },
          );

          await query(
            `INSERT INTO activity_logs (user_id, action, resource_type, resource_id, details, ip_address, user_agent, method, endpoint, status_code)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
              info.userId || null,
              info.action,
              info.resourceType || null,
              info.resourceId || null,
              JSON.stringify(info.details || {}),
              info.ipAddress || null,
              info.userAgent || null,
              info.method || null,
              info.endpoint || null,
              info.statusCode || null,
            ],
          );

          console.log(
            "DatabaseActivityTransport: Activity logged successfully",
          );
        }
      } catch (error) {
        console.error(
          "DatabaseActivityTransport: Failed to log activity to database:",
          error,
        );
        console.error("DatabaseActivityTransport: Error details:", {
          message: error.message,
          stack: error.stack,
          info: info,
        });
      } finally {
        callback();
      }
    })();
  }
}

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, "../logs");

// Logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: logFormat,
  transports: [
    // Console transport
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple(),
      ),
    }),

    // File transport for errors
    new DailyRotateFile({
      filename: path.join(logsDir, "error-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      level: "error",
      maxSize: "20m",
      maxFiles: "14d",
      zippedArchive: true,
    }),

    // File transport for all logs
    new DailyRotateFile({
      filename: path.join(logsDir, "combined-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
      zippedArchive: true,
    }),

    // Database transports
    new DatabaseErrorTransport(),
    new DatabaseActivityTransport(),
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(logsDir, "exceptions.log"),
    }),
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join(logsDir, "rejections.log"),
    }),
  ],
});

// Helper functions
const logActivity = (userId, action, details = {}) => {
  console.log("Logging activity:", { userId, action, details }); // Debug log
  logger.info("Activity logged", {
    activity: true,
    userId,
    action,
    resourceType: details.resourceType,
    resourceId: details.resourceId,
    details: details.data,
    ipAddress: details.ipAddress,
    userAgent: details.userAgent,
    method: details.method,
    endpoint: details.endpoint,
    statusCode: details.statusCode,
  });
};

const logError = (error, context = {}) => {
  logger.error(error.message, {
    stack: error.stack,
    userId: context.userId,
    endpoint: context.endpoint,
    method: context.method,
    statusCode: context.statusCode,
    userAgent: context.userAgent,
    ipAddress: context.ipAddress,
  });
};

module.exports = {
  logger,
  logActivity,
  logError,
};
