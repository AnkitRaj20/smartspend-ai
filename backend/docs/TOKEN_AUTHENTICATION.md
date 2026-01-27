# Token Authentication & Refresh - Frontend Integration Guide

## Overview
The backend now implements production-grade JWT token authentication with automatic refresh token rotation, revocation tracking, and security measures.

## Key Features
- ✅ Access tokens expire in 15 minutes
- ✅ Refresh tokens expire in 7 days
- ✅ Automatic token rotation on refresh
- ✅ Token revocation tracking (prevents reuse)
- ✅ Device and IP tracking
- ✅ Logout from all devices support
- ✅ Automatic cleanup of expired tokens

## Token Flow

### 1. Login/Register
```javascript
// Response includes both tokens
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

**Store both tokens securely:**
- `accessToken` - Use for API requests (short-lived, 15min)
- `refreshToken` - Use to get new access tokens (long-lived, 7 days)

### 2. Making API Requests
```javascript
// Add access token to Authorization header
headers: {
  'Authorization': `Bearer ${accessToken}`
}
```

### 3. Handling Token Expiration

#### Option A: Proactive Refresh (Recommended)
The backend sends a header when token is about to expire:

```javascript
// Check response headers after each request
if (response.headers['x-token-refresh-required'] === 'true') {
  // Token expires in < 5 minutes, refresh it
  await refreshAccessToken();
}
```

#### Option B: Reactive Refresh
Handle 401 errors with TOKEN_EXPIRED code:

```javascript
try {
  const response = await apiCall();
} catch (error) {
  if (error.response?.status === 401 && 
      error.response?.data?.code === 'TOKEN_EXPIRED') {
    // Refresh token and retry
    await refreshAccessToken();
    return apiCall(); // Retry original request
  }
}
```

### 4. Refresh Token Endpoint

```javascript
async function refreshAccessToken() {
  try {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        refreshToken: getStoredRefreshToken()
      })
    });

    const data = await response.json();
    
    if (data.success) {
      // Store new tokens
      storeTokens(data.data.accessToken, data.data.refreshToken);
      return data.data.accessToken;
    } else {
      // Refresh token invalid/expired - redirect to login
      redirectToLogin();
    }
  } catch (error) {
    redirectToLogin();
  }
}
```

### 5. Logout

#### Single Device Logout
```javascript
await fetch('/api/auth/logout', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    refreshToken: getStoredRefreshToken()
  })
});

// Clear stored tokens
clearTokens();
```

#### Logout from All Devices
```javascript
await fetch('/api/auth/logout-all', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});

// Clear stored tokens
clearTokens();
```

## Implementation Example (Axios Interceptor)

```javascript
import axios from 'axios';

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor
axios.interceptors.request.use(
  config => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor
axios.interceptors.response.use(
  response => {
    // Check if token refresh is recommended
    if (response.headers['x-token-refresh-required'] === 'true') {
      // Refresh in background (don't block current request)
      refreshAccessToken().catch(() => {});
    }
    return response;
  },
  async error => {
    const originalRequest = error.config;

    // Handle token expiration
    if (error.response?.status === 401 && 
        error.response?.data?.code === 'TOKEN_EXPIRED' &&
        !originalRequest._retry) {
      
      if (isRefreshing) {
        // Queue requests while refreshing
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axios(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axios(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle revoked tokens
    if (error.response?.data?.code === 'TOKEN_REVOKED') {
      clearTokens();
      redirectToLogin();
    }

    return Promise.reject(error);
  }
);
```

## Error Codes

| Code | Description | Action |
|------|-------------|--------|
| `TOKEN_EXPIRED` | Access token expired | Refresh token and retry |
| `INVALID_REFRESH_TOKEN` | Refresh token invalid/expired | Redirect to login |
| `TOKEN_REVOKED` | Token was revoked (security) | Clear tokens, redirect to login |

## Backend Changes Summary

1. **Enhanced Security**
   - JWT signature verification on refresh
   - Token rotation (old tokens revoked)
   - Unique token IDs to prevent replay attacks
   - Device and IP tracking

2. **New Features**
   - `X-Token-Refresh-Required` header
   - Logout from all devices
   - Automatic token cleanup
   - Token revocation tracking

3. **Database Changes**
   - Added `revoked`, `last_used_at`, `device_info`, `ip_address` columns
   - Tokens are revoked, not deleted (audit trail)
   - Automatic cleanup of old revoked tokens
