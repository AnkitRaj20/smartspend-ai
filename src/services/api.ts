import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let refreshTimer: NodeJS.Timeout | null = null;
let refreshPromise: Promise<string> | null = null;

const refreshTokenCall = async (): Promise<string> => {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }
  
  const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
  const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data.data;

  localStorage.setItem('accessToken', newAccessToken);
  localStorage.setItem('refreshToken', newRefreshToken);
  
  // Reschedule
  scheduleTokenRefresh();
  
  return newAccessToken;
};

const getRefreshTokenPromise = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = refreshTokenCall().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

// Schedule automatic token refresh
const scheduleTokenRefresh = () => {
  if (refreshTimer) clearTimeout(refreshTimer);
  
  const accessToken = localStorage.getItem('accessToken');
  if (!accessToken) return;

  try {
    const payload = JSON.parse(atob(accessToken.split('.')[1]));
    const expiresIn = (payload.exp * 1000) - Date.now();
    
    // Refresh 2 minutes before expiry
    const refreshIn = Math.max(expiresIn - 2 * 60 * 1000, 0);
    
    refreshTimer = setTimeout(async () => {
      try {
        await getRefreshTokenPromise();
      } catch (error) {
        console.error('Auto token refresh failed:', error);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }, refreshIn);
  } catch (error) {
    console.error('Failed to schedule token refresh:', error);
  }
};

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle token refresh
apiClient.interceptors.response.use(
  (response) => {
    // Check if backend signals token refresh needed
    if (response.headers['x-token-refresh-required'] === 'true') {
      getRefreshTokenPromise().catch(() => {});
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Skip auth redirects for login/register endpoints
    const isAuthEndpoint = originalRequest.url?.includes('/auth/login') || 
                          originalRequest.url?.includes('/auth/register');
    
    if (isAuthEndpoint) {
      return Promise.reject(error);
    }

    // Handle token revocation
    if (error.response?.data?.code === 'TOKEN_REVOKED') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      if (refreshTimer) clearTimeout(refreshTimer);
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // Handle token expiration
    if (error.response?.status === 401 && 
        error.response?.data?.code === 'TOKEN_EXPIRED' && 
        !originalRequest._retry) {
      
      originalRequest._retry = true;

      try {
        const newAccessToken = await getRefreshTokenPromise();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (refreshTimer) clearTimeout(refreshTimer);
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Other 401 errors - but not on auth endpoints
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      if (refreshTimer) clearTimeout(refreshTimer);
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// Initialize token refresh on module load
scheduleTokenRefresh();

export default apiClient;
export { scheduleTokenRefresh };
