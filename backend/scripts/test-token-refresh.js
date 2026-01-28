#!/usr/bin/env node

/**
 * Token Refresh Test Script
 * Tests the complete token refresh flow
 */

const { generateTokens, verifyAccessToken, verifyRefreshToken } = require('../config/auth');

console.log('🧪 Testing Token Refresh Flow\n');

// Test 1: Generate tokens
console.log('1️⃣ Generating tokens...');
const userId = '123e4567-e89b-12d3-a456-426614174000';
const email = 'test@example.com';
const tokens = generateTokens(userId, email);

console.log('✅ Access Token:', tokens.accessToken.substring(0, 50) + '...');
console.log('✅ Refresh Token:', tokens.refreshToken.substring(0, 50) + '...');

// Test 2: Verify access token
console.log('\n2️⃣ Verifying access token...');
try {
  const decoded = verifyAccessToken(tokens.accessToken);
  console.log('✅ Access token valid');
  console.log('   - User ID:', decoded.userId);
  console.log('   - Email:', decoded.email);
  console.log('   - Type:', decoded.type);
  console.log('   - Expires:', new Date(decoded.exp * 1000).toISOString());
} catch (error) {
  console.log('❌ Access token verification failed:', error.message);
}

// Test 3: Verify refresh token
console.log('\n3️⃣ Verifying refresh token...');
try {
  const decoded = verifyRefreshToken(tokens.refreshToken);
  console.log('✅ Refresh token valid');
  console.log('   - User ID:', decoded.userId);
  console.log('   - Email:', decoded.email);
  console.log('   - Type:', decoded.type);
  console.log('   - Token ID:', decoded.tokenId);
  console.log('   - Expires:', new Date(decoded.exp * 1000).toISOString());
} catch (error) {
  console.log('❌ Refresh token verification failed:', error.message);
}

// Test 4: Try to use refresh token as access token (should fail)
console.log('\n4️⃣ Testing token type validation...');
try {
  verifyAccessToken(tokens.refreshToken);
  console.log('❌ Security issue: Refresh token accepted as access token!');
} catch (error) {
  console.log('✅ Token type validation working: Refresh token rejected as access token');
}

// Test 5: Generate new tokens (rotation)
console.log('\n5️⃣ Testing token rotation...');
const newTokens = generateTokens(userId, email);
console.log('✅ New tokens generated');
console.log('   - Old refresh token:', tokens.refreshToken.substring(0, 30) + '...');
console.log('   - New refresh token:', newTokens.refreshToken.substring(0, 30) + '...');
console.log('   - Tokens are different:', tokens.refreshToken !== newTokens.refreshToken ? '✅' : '❌');

console.log('\n✅ All token tests completed!\n');
console.log('📝 Next steps:');
console.log('   1. Start the server: npm start');
console.log('   2. Test login endpoint: POST /api/auth/login');
console.log('   3. Test refresh endpoint: POST /api/auth/refresh');
console.log('   4. Check X-Token-Refresh-Required header on API calls');
