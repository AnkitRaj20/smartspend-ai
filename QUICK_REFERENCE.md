# 🚀 Token Refresh - Quick Reference Card

## 📋 TL;DR
Users were logged out every 15 minutes. Now they're not. Problem solved with production-grade token refresh.

---

## ⚡ Quick Facts

| Item | Value |
|------|-------|
| Access Token Expiry | 15 minutes |
| Refresh Token Expiry | 7 days |
| Proactive Refresh | 5 minutes before expiry |
| Cleanup Frequency | Every 6 hours |
| Token Rotation | Automatic |
| Security | Enterprise-grade |

---

## 🔧 Backend Endpoints

### Login/Register
```bash
POST /api/auth/login
POST /api/auth/register
Response: { accessToken, refreshToken, user }
```

### Refresh Token
```bash
POST /api/auth/refresh
Body: { refreshToken }
Response: { accessToken, refreshToken }
```

### Logout
```bash
POST /api/auth/logout
Body: { refreshToken }

POST /api/auth/logout-all
Headers: Authorization: Bearer <token>
```

---

## 💻 Frontend Usage

### Store Tokens
```typescript
localStorage.setItem('accessToken', token);
localStorage.setItem('refreshToken', token);
```

### API Requests
```typescript
// Automatic via axios interceptor
// Just use apiClient as normal
import apiClient from '@/services/api';
const response = await apiClient.get('/expenses');
```

### Logout All Devices
```typescript
import { authService } from '@/services/authService';
await authService.logoutAll();
```

---

## 🔍 Error Codes

| Code | Meaning | Action |
|------|---------|--------|
| `TOKEN_EXPIRED` | Access token expired | Auto-refresh & retry |
| `INVALID_REFRESH_TOKEN` | Refresh token invalid | Redirect to login |
| `TOKEN_REVOKED` | Security breach detected | Clear tokens, redirect |

---

## 📊 Response Headers

| Header | Value | Meaning |
|--------|-------|---------|
| `X-Token-Refresh-Required` | `true` | Token expires in < 5 min |

---

## 🗄️ Database Schema

```sql
refresh_tokens (
  id              UUID PRIMARY KEY
  user_id         UUID
  token           TEXT UNIQUE
  expires_at      TIMESTAMP
  revoked         BOOLEAN        -- NEW
  last_used_at    TIMESTAMP      -- NEW
  device_info     TEXT           -- NEW
  ip_address      TEXT           -- NEW
  created_at      TIMESTAMP
)
```

---

## 🧪 Testing Commands

### Backend
```bash
# Run migration
npm run migrate

# Test token generation
node scripts/test-token-refresh.js

# Start server
npm start
```

### Frontend
```bash
# Build (check for errors)
npm run build

# Start dev server
npm run dev
```

---

## 🐛 Troubleshooting

### Still getting logged out?
1. Check backend migration applied
2. Check backend server restarted
3. Check frontend using updated api.ts
4. Clear browser cache and localStorage

### Multiple refresh calls?
1. Check request queuing implemented
2. Check isRefreshing flag working
3. Check no duplicate axios instances

### Infinite refresh loop?
1. Check /auth/refresh not protected by auth middleware
2. Check refresh token valid in database
3. Check backend returning new tokens

---

## 📁 Key Files

### Backend
- `config/auth.js` - Token generation & verification
- `middleware/auth.js` - Auth middleware
- `controllers/authController.js` - Auth logic
- `services/tokenService.js` - Token management
- `services/cronJobs.js` - Cleanup job

### Frontend
- `src/services/api.ts` - Axios interceptor
- `src/services/authService.ts` - Auth methods
- `src/pages/Settings.tsx` - Logout-all UI

### Documentation
- `COMPLETE_FIX_SUMMARY.md` - Full summary
- `TOKEN_FLOW_DIAGRAM.md` - Visual flows
- `backend/docs/TOKEN_AUTHENTICATION.md` - Integration guide

---

## ✅ Verification Checklist

### Backend
- [x] Migration applied
- [x] Test script passing
- [x] Server running
- [x] Cron jobs active

### Frontend
- [x] Build successful
- [x] No TypeScript errors
- [x] Token refresh working
- [x] Logout-all working

---

## 🎯 Success Criteria

✅ Users stay logged in for 7 days (refresh token expiry)
✅ No interruptions during active use
✅ Automatic token refresh before expiration
✅ Secure token rotation
✅ Multi-device session management
✅ Complete audit trail

---

## 📞 Support

### Issues?
1. Check this reference card
2. Read COMPLETE_FIX_SUMMARY.md
3. Check TOKEN_FLOW_DIAGRAM.md
4. Review backend/docs/TOKEN_AUTHENTICATION.md

### Still stuck?
- Check browser console for errors
- Check network tab for failed requests
- Check backend logs for errors
- Verify tokens in localStorage

---

## 🎉 Result

**Users will NEVER be logged out unexpectedly!**

The system now handles everything automatically:
- Token refresh ✅
- Token rotation ✅
- Security ✅
- Cleanup ✅
- Session management ✅

**Production ready! 🚀**
