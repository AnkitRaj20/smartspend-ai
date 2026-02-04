const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { healthCheck } = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { sanitizeInput, preventParameterPollution } = require('./middleware/security');
const { initializeCronJobs, stopCronJobs } = require('./services/cronJobs');

// Initialize Express app
const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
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
    preload: true
  },
  noSniff: true,
  xssFilter: true,
  hidePoweredBy: true,
}));

// CORS configuration

const corsOptions = {
  origin: process.env.FRONTEND_URL || "https://finoryx.vercel.app",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Razorpay webhook route (needs raw body, must be before body parser)
// const { handleWebhook } = require('./controllers/subscriptionController');
// app.post('/api/webhooks/razorpay', express.raw({ type: 'application/json' }), handleWebhook);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Security middleware
app.use(sanitizeInput);
app.use(preventParameterPollution);

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', async (req, res) => {
  const dbHealthy = await healthCheck();

  res.status(dbHealthy ? 200 : 503).json({
    success: dbHealthy,
    message: dbHealthy ? 'Server is healthy' : 'Database connection failed',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/subscription', require('./routes/subscription'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/bank-accounts', require('./routes/bankAccounts'));
app.use('/api/budget', require('./routes/budget'));
app.use('/api/recurring-expenses', require('./routes/recurringExpenses'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/export', require('./routes/export'));
app.use('/api/import', require('./routes/import'));

// 404 handler
app.use(notFound);

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║  Finoryx Backend Server Started   ║
  ╠═══════════════════════════════════════╣
  ║  Port: ${PORT}                        
  ║  Environment: ${process.env.NODE_ENV || 'development'}
  ║  Frontend: ${process.env.FRONTEND_URL || 'http://localhost:8080'}
  ╚═══════════════════════════════════════╝
  `);

  // Initialize cron jobs after server starts
  initializeCronJobs();
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  stopCronJobs();
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  stopCronJobs();
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = app;

