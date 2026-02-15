/**
 * Environment Variable Validation
 * Validates required environment variables at startup
 */

const requiredEnvVars = [
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD'
];

const optionalEnvVars = [
  'PORT',
  'NODE_ENV',
  'FRONTEND_URL',
  'BCRYPT_ROUNDS',
  'JWT_EXPIRES_IN',
  'JWT_REFRESH_EXPIRES_IN',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'RAZORPAY_WEBHOOK_SECRET',
  'RESEND_API_KEY',
  'FROM_EMAIL',
  'SUPPORT_EMAIL'
];

/**
 * Validate environment variables
 */
function validateEnv() {
  const missing = [];
  const warnings = [];

  // Check required variables
  for (const varName of requiredEnvVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  // Check JWT secret strength
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    warnings.push('JWT_SECRET should be at least 32 characters long');
  }

  if (process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.length < 32) {
    warnings.push('JWT_REFRESH_SECRET should be at least 32 characters long');
  }

  // Check NODE_ENV
  if (!process.env.NODE_ENV) {
    warnings.push('NODE_ENV not set, defaulting to development');
  }

  // Check optional but recommended variables
  const recommendedVars = ['RESEND_API_KEY', 'RAZORPAY_KEY_ID'];
  for (const varName of recommendedVars) {
    if (!process.env[varName]) {
      warnings.push(`${varName} not set - some features may not work`);
    }
  }

  // Report results
  if (missing.length > 0) {
    console.error('\n❌ MISSING REQUIRED ENVIRONMENT VARIABLES:');
    missing.forEach(varName => console.error(`   - ${varName}`));
    console.error('\nPlease set these variables in your .env file\n');
    process.exit(1);
  }

  if (warnings.length > 0) {
    console.warn('\n⚠️  ENVIRONMENT WARNINGS:');
    warnings.forEach(warning => console.warn(`   - ${warning}`));
    console.warn('');
  }

  console.log('✅ Environment variables validated successfully\n');
}

/**
 * Get environment info for logging
 */
function getEnvInfo() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 5000,
    dbHost: process.env.DB_HOST,
    dbName: process.env.DB_NAME,
    frontendUrl: process.env.FRONTEND_URL || 'not set'
  };
}

module.exports = {
  validateEnv,
  getEnvInfo
};
