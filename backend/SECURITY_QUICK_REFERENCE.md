# Security Quick Reference Guide

## 🚀 Quick Start

### Before Running the Application

1. **Set Environment Variables**
```bash
cp .env.example .env
# Edit .env and set all required variables
```

2. **Generate Strong Secrets**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

3. **Validate Configuration**
```bash
npm start  # Will validate env vars automatically
```

---

## 🔒 Security Features Enabled

### ✅ Authentication
- JWT with 15-minute access tokens
- 7-day refresh tokens with rotation
- Bcrypt password hashing (10 rounds)
- Rate limiting: 5 attempts per 15 minutes

### ✅ Input Protection
- XSS prevention via sanitization
- SQL injection prevention (parameterized queries)
- Path traversal prevention
- Parameter pollution prevention
- File upload restrictions (CSV only, 5MB max)

### ✅ Network Security
- CORS with origin validation
- Security headers (CSP, HSTS, X-Frame-Options)
- Rate limiting: 100 requests per 15 minutes
- Request timeouts: 120 seconds
- Body size limit: 10MB

### ✅ Monitoring
- Security event logging
- Suspicious pattern detection
- Failed authentication tracking
- Rate limit violation logging

---

## 📝 Common Tasks

### Adding a New Endpoint

1. **Add input validation**
```javascript
if (!field || field.length > 100) {
  return res.status(400).json({
    success: false,
    message: 'Invalid field'
  });
}
```

2. **Use parameterized queries**
```javascript
await query('SELECT * FROM table WHERE id = $1', [id]);
```

3. **Handle errors properly**
```javascript
try {
  // Your code
} catch (error) {
  next(error);  // Don't expose error details
}
```

### Adding Rate Limiting to Route

```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many requests'
});

router.post('/endpoint', limiter, controller);
```

---

## ⚠️ Security Checklist for New Code

- [ ] Input validation for all parameters
- [ ] Parameterized database queries
- [ ] Error handling without detail exposure
- [ ] Rate limiting for sensitive endpoints
- [ ] Authentication required where needed
- [ ] Authorization checks (user owns resource)
- [ ] Length limits on string inputs
- [ ] Type validation for numbers
- [ ] Email format validation
- [ ] UUID format validation for IDs

---

## 🐛 Common Security Mistakes to Avoid

### ❌ DON'T
```javascript
// SQL Injection risk
query(`SELECT * FROM users WHERE id = ${id}`);

// Error disclosure
res.status(500).json({ error: error.message });

// No input validation
const { amount } = req.body;
await query('INSERT INTO expenses (amount) VALUES ($1)', [amount]);

// String interpolation in queries
query(`ORDER BY ${sortColumn}`);
```

### ✅ DO
```javascript
// Parameterized query
query('SELECT * FROM users WHERE id = $1', [id]);

// Generic error
res.status(500).json({ success: false, message: 'Internal server error' });

// Input validation
if (!amount || isNaN(amount) || amount <= 0) {
  return res.status(400).json({ success: false, message: 'Invalid amount' });
}

// Whitelist approach
const allowedColumns = ['date', 'amount'];
const column = allowedColumns.includes(sortBy) ? sortBy : 'date';
```

---

## 🔍 Debugging Security Issues

### Check Security Logs
```bash
# Look for security events in console
grep "SECURITY EVENT" logs/app.log
```

### Test Rate Limiting
```bash
# Send multiple requests quickly
for i in {1..10}; do curl http://localhost:5000/api/auth/login; done
```

### Validate Environment
```bash
npm start  # Will show warnings for missing/weak configs
```

---

## 📊 Monitoring

### Key Metrics to Watch
- Failed authentication attempts per IP
- Rate limit violations per endpoint
- Suspicious pattern detections
- Error rates by endpoint
- Response times

### Security Events Logged
- `SUSPICIOUS_PATH` - Path traversal attempts
- `SUSPICIOUS_QUERY` - SQL injection attempts
- `SUSPICIOUS_BODY` - XSS attempts
- `FAILED_AUTH` - Failed login attempts
- `RATE_LIMIT_EXCEEDED` - Too many requests

---

## 🆘 Incident Response

### If Security Issue Detected

1. **Immediate Actions**
   - Check security logs for details
   - Identify affected endpoints/users
   - Block malicious IPs if needed

2. **Investigation**
   - Review request patterns
   - Check for data breaches
   - Assess impact

3. **Remediation**
   - Apply fixes
   - Update security rules
   - Notify affected users if needed

4. **Documentation**
   - Document incident
   - Update security procedures
   - Share lessons learned

---

## 📚 Additional Resources

### Documentation
- `SECURITY_FIXES.md` - Critical/High fixes
- `MEDIUM_LOW_FIXES.md` - Medium/Low fixes
- `COMPLETE_SECURITY_SUMMARY.md` - Full audit report

### Code Examples
- `middleware/security.js` - Security middleware
- `middleware/securityLogger.js` - Logging examples
- `utils/envValidator.js` - Configuration validation

---

## 🔧 Maintenance

### Weekly
- [ ] Review security logs
- [ ] Check for dependency updates
- [ ] Monitor error rates

### Monthly
- [ ] Review access patterns
- [ ] Update dependencies
- [ ] Review security configurations

### Quarterly
- [ ] Security audit
- [ ] Penetration testing
- [ ] Update security documentation

---

## 💡 Tips

1. **Always validate input** - Never trust user input
2. **Use parameterized queries** - Prevent SQL injection
3. **Log security events** - Enable incident response
4. **Keep dependencies updated** - Patch vulnerabilities
5. **Test security features** - Verify they work
6. **Review code changes** - Catch issues early
7. **Monitor production** - Detect attacks quickly

---

## 🎯 Quick Commands

```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Check for vulnerable dependencies
npm audit

# Fix vulnerable dependencies
npm audit fix

# Start with environment validation
npm start

# Run in production mode
NODE_ENV=production npm start
```

---

**Remember:** Security is not a one-time task, it's an ongoing process!

Stay vigilant, keep learning, and always prioritize security in your code.
