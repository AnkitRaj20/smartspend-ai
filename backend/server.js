const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const { validateEnv } = require("./utils/envValidator");
const { healthCheck } = require("./config/database");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const { logError } = require("./config/logger");
const {
  sanitizeInput,
  preventParameterPollution,
  addSecurityHeaders,
} = require("./middleware/security");
const { checkSuspiciousPatterns } = require("./middleware/securityLogger");
const { initializeCronJobs, stopCronJobs } = require("./services/cronJobs");

// Validate environment variables before starting
validateEnv();

// Initialize Express app
const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
    noSniff: true,
    xssFilter: true,
    hidePoweredBy: true,
  }),
);

// CORS configuration
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
  : ["https://finoryx.vercel.app"];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400, // 24 hours
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// Rate limiting
if (process.env.NODE_ENV === "production") {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each IP to 1000 requests per windowMs
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use("/api/", limiter);
}
// Razorpay webhook route (needs raw body, must be before body parser)
// const { handleWebhook } = require('./controllers/subscriptionController');
// app.post('/api/webhooks/razorpay', express.raw({ type: 'application/json' }), handleWebhook);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(
  express.urlencoded({ extended: true, limit: "10mb", parameterLimit: 10000 }),
);
app.use(cookieParser());

// Security middleware
app.use(checkSuspiciousPatterns);
app.use(sanitizeInput);
app.use(preventParameterPollution);
app.use(addSecurityHeaders);

// Logging middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// Health check endpoint
app.get("/health", async (req, res) => {
  const dbHealthy = await healthCheck();

  res.status(dbHealthy ? 200 : 503).json({
    success: dbHealthy,
    message: dbHealthy ? "Server is healthy" : "Database connection failed",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
console.log("Loading auth...");
app.use("/api/auth", require("./routes/auth"));
console.log("Loading subscription...");
app.use("/api/subscription", require("./routes/subscription"));
console.log("Loading notifications...");
app.use("/api/notifications", require("./routes/notifications"));
console.log("Loading test-notifications...");
app.use("/api/notifications", require("./routes/test-notifications")); // Test endpoint
console.log("Loading expenses...");
app.use("/api/expenses", require("./routes/expenses"));
console.log("Loading categories...");
app.use("/api/categories", require("./routes/categories"));
console.log("Loading bank-accounts...");
app.use("/api/bank-accounts", require("./routes/bankAccounts"));
console.log("Loading budget...");
app.use("/api/budget", require("./routes/budget"));
console.log("Loading recurring-expenses...");
app.use("/api/recurring-expenses", require("./routes/recurringExpenses"));
console.log("Loading groups...");
app.use("/api/groups", require("./routes/groups"));
console.log("Loading export...");
app.use("/api/export", require("./routes/export"));
console.log("Loading import...");
app.use("/api/import", require("./routes/import"));
console.log("Loading aiInsights...");
app.use("/api/ai", require("./routes/aiInsights"));
console.log("Loading webhooks...");
app.use("/api/webhooks", require("./routes/emailWebhook"));
console.log("Loading admin...");
app.use("/api/admin", require("./routes/admin"));
console.log("Routes loaded!");

// 404 handler
app.use(notFound);

// Error handling middleware (must be last)
app.use((err, req, res, next) => {
  // Log error to database and files
  logError(err, {
    userId: req.user?.id,
    endpoint: req.originalUrl,
    method: req.method,
    statusCode: err.statusCode || 500,
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip || req.connection.remoteAddress
  });

  // Call original error handler
  errorHandler(err, req, res, next);
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║  Finoryx Backend Server Started   ║
  ╠═══════════════════════════════════════╣
  ║  Port: ${PORT}                        
  ║  Environment: ${process.env.NODE_ENV || "development"}
  ║  Frontend: ${process.env.FRONTEND_URL || "http://localhost:8082"}
  ╚═══════════════════════════════════════╝
  `);

  // Initialize cron jobs after server starts
  initializeCronJobs();

});

server.on('error', (err) => {
  console.error("SERVER LISTEN ERROR:", err);
  process.exit(1);
});

// Set server timeout (2 minutes)
server.timeout = 120000;
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  stopCronJobs();
  server.close(() => {
    console.log("HTTP server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\nSIGINT signal received: closing HTTP server");
  stopCronJobs();
  server.close(() => {
    console.log("HTTP server closed");
    process.exit(0);
  });
});

module.exports = app;
