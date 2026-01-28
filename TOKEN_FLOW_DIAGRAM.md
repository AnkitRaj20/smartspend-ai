# Token Refresh Flow - Visual Guide

## 🔄 Complete Token Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER LOGIN/REGISTER                          │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Backend Generates:                                                  │
│  • Access Token (JWT, 15min expiry)                                 │
│  • Refresh Token (JWT, 7d expiry, unique ID)                        │
│  • Stores refresh token in DB with device info & IP                 │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Frontend Stores:                                                    │
│  • localStorage.setItem('accessToken', ...)                         │
│  • localStorage.setItem('refreshToken', ...)                        │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      USER MAKES API REQUESTS                         │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
        ┌───────────────────┐       ┌───────────────────┐
        │  Token Valid      │       │  Token Expired    │
        │  (< 15 min old)   │       │  (> 15 min old)   │
        └───────────────────┘       └───────────────────┘
                    │                           │
                    ▼                           ▼
        ┌───────────────────┐       ┌───────────────────┐
        │ Backend Processes │       │ Backend Returns   │
        │ Request           │       │ 401 TOKEN_EXPIRED │
        └───────────────────┘       └───────────────────┘
                    │                           │
                    ▼                           ▼
        ┌───────────────────┐       ┌───────────────────┐
        │ Check Token Age   │       │ Frontend Queues   │
        │ < 5 min left?     │       │ Request           │
        └───────────────────┘       └───────────────────┘
                    │                           │
            ┌───────┴───────┐                   ▼
            │               │       ┌───────────────────┐
            ▼               ▼       │ Call /auth/refresh│
    ┌───────────┐   ┌───────────┐  │ with refresh token│
    │ Yes       │   │ No        │  └───────────────────┘
    │ Send      │   │ Return    │              │
    │ X-Token-  │   │ Response  │              ▼
    │ Refresh-  │   └───────────┘  ┌───────────────────┐
    │ Required  │                  │ Backend Verifies: │
    └───────────┘                  │ • JWT signature   │
            │                      │ • Token in DB     │
            ▼                      │ • Not revoked     │
    ┌───────────────────┐          └───────────────────┘
    │ Frontend Sees     │                      │
    │ Header            │              ┌───────┴───────┐
    └───────────────────┘              │               │
            │                          ▼               ▼
            ▼                  ┌───────────┐   ┌───────────┐
    ┌───────────────────┐      │ Valid     │   │ Invalid   │
    │ Refresh Token in  │      │ Generate  │   │ Return    │
    │ Background        │      │ New Tokens│   │ 401 Error │
    │ (Non-blocking)    │      └───────────┘   └───────────┘
    └───────────────────┘              │               │
                                       ▼               ▼
                           ┌───────────────────┐  ┌───────────┐
                           │ • Revoke old      │  │ Frontend  │
                           │   refresh token   │  │ Redirects │
                           │ • Store new       │  │ to Login  │
                           │   refresh token   │  └───────────┘
                           │ • Return new      │
                           │   tokens          │
                           └───────────────────┘
                                       │
                                       ▼
                           ┌───────────────────┐
                           │ Frontend Updates  │
                           │ localStorage      │
                           └───────────────────┘
                                       │
                                       ▼
                           ┌───────────────────┐
                           │ Retry Original    │
                           │ Request with      │
                           │ New Token         │
                           └───────────────────┘
                                       │
                                       ▼
                           ┌───────────────────┐
                           │ SUCCESS!          │
                           │ User Never        │
                           │ Noticed           │
                           └───────────────────┘
```

## 🔐 Security Breach Detection Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│              Revoked Token Used (Potential Theft)                    │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Backend Detects:                                                    │
│  • Token exists in DB                                                │
│  • Token marked as revoked = true                                    │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Security Response:                                                  │
│  • Revoke ALL user's refresh tokens                                  │
│  • Return TOKEN_REVOKED error                                        │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Frontend Response:                                                  │
│  • Clear all tokens from localStorage                                │
│  • Redirect to login page                                            │
│  • User must re-authenticate                                         │
└─────────────────────────────────────────────────────────────────────┘
```

## 🔄 Concurrent Requests Flow

```
Time: T0
┌─────────────────────────────────────────────────────────────────────┐
│  Multiple API Requests Made Simultaneously                           │
│  Request A, Request B, Request C                                     │
└─────────────────────────────────────────────────────────────────────┘
                                  │
Time: T1                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│  All Return 401 TOKEN_EXPIRED                                        │
└─────────────────────────────────────────────────────────────────────┘
                                  │
Time: T2                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Request A Interceptor:                                              │
│  • Sets isRefreshing = true                                          │
│  • Calls /auth/refresh                                               │
└─────────────────────────────────────────────────────────────────────┘
                                  │
Time: T3                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Request B & C Interceptors:                                         │
│  • See isRefreshing = true                                           │
│  • Add to failedQueue                                                │
│  • Wait for refresh to complete                                      │
└─────────────────────────────────────────────────────────────────────┘
                                  │
Time: T4                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Refresh Completes:                                                  │
│  • New tokens received                                               │
│  • localStorage updated                                              │
│  • isRefreshing = false                                              │
└─────────────────────────────────────────────────────────────────────┘
                                  │
Time: T5                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Process Queue:                                                      │
│  • Update all queued requests with new token                         │
│  • Execute Request A, B, C                                           │
│  • All succeed                                                       │
└─────────────────────────────────────────────────────────────────────┘

Result: Only ONE refresh call made, all requests succeed!
```

## 🧹 Automatic Cleanup Flow

```
Every 6 Hours
┌─────────────────────────────────────────────────────────────────────┐
│  Cron Job Triggers: cleanupExpiredTokens()                           │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Database Query:                                                     │
│  DELETE FROM refresh_tokens WHERE                                    │
│    expires_at < NOW() OR                                             │
│    (revoked = true AND created_at < NOW() - INTERVAL '7 days')      │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Result:                                                             │
│  • Expired tokens removed                                            │
│  • Old revoked tokens removed (7+ days old)                          │
│  • Recent revoked tokens kept (audit trail)                          │
│  • Log: "Removed X expired/revoked tokens"                           │
└─────────────────────────────────────────────────────────────────────┘
```

## 🚪 Logout All Devices Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│  User Clicks "Logout All Devices" in Settings                        │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Confirmation Dialog:                                                │
│  "This will sign you out from all devices..."                        │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Frontend: POST /api/auth/logout-all                                 │
│  Headers: Authorization: Bearer <access_token>                       │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Backend:                                                            │
│  UPDATE refresh_tokens                                               │
│  SET revoked = true                                                  │
│  WHERE user_id = <current_user_id>                                   │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Frontend:                                                           │
│  • Clear localStorage                                                │
│  • Redirect to /login                                                │
│  • Show success message                                              │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Result:                                                             │
│  • All devices logged out                                            │
│  • All refresh tokens revoked                                        │
│  • User must login again on each device                              │
└─────────────────────────────────────────────────────────────────────┘
```

## 📊 Token States

```
┌──────────────────────────────────────────────────────────────────┐
│                      REFRESH TOKEN STATES                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ✅ ACTIVE                                                        │
│     • revoked = false                                            │
│     • expires_at > NOW()                                         │
│     • Can be used to get new access token                        │
│                                                                   │
│  ⏰ EXPIRED                                                       │
│     • expires_at < NOW()                                         │
│     • Cannot be used                                             │
│     • Cleaned up by cron job                                     │
│                                                                   │
│  🚫 REVOKED                                                       │
│     • revoked = true                                             │
│     • Cannot be used                                             │
│     • Kept for 7 days (audit trail)                              │
│     • Then cleaned up by cron job                                │
│                                                                   │
│  ⚠️  REUSED (Security Breach)                                    │
│     • Revoked token used again                                   │
│     • Triggers: Revoke ALL user tokens                           │
│     • User must re-authenticate                                  │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

## 🎯 Key Metrics

```
┌──────────────────────────────────────────────────────────────────┐
│                      MONITORING METRICS                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Token Refresh Rate                                              │
│  └─ Expected: ~1 per user per 15 minutes                         │
│                                                                   │
│  Revoked Token Attempts                                          │
│  └─ Expected: Near zero (indicates attacks if high)              │
│                                                                   │
│  Cleanup Count                                                   │
│  └─ Expected: Varies (depends on user activity)                  │
│                                                                   │
│  Active Sessions per User                                        │
│  └─ Expected: 1-5 (depends on devices)                           │
│                                                                   │
│  Concurrent Refresh Calls                                        │
│  └─ Expected: 1 (request queuing working)                        │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

This visual guide shows exactly how the token refresh mechanism works at every step!
