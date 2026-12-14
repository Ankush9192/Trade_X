import axios from 'axios';

/**
 * Central Axios instance for TradeX frontend-backend communication.
 * Base URL defaults to http://localhost:5001/api (Express server).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Automatically attach JWT token from localStorage to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tradex_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle global errors like 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If token is invalid or expired, clear it
      console.warn('Session expired or unauthorized. Logging out.');
    }
    return Promise.reject(error);
  }
);

export default api;
