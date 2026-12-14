import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('tradex_token') || null);
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('tradex_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Validate existing token with backend on initial load
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem('tradex_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('tradex_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn('Session verification notice:', err.message);
          // If 401 Unauthorized, clean up
          if (err.response && err.response.status === 401) {
            logout();
          }
        }
      }
    };

    verifySession();
  }, []);

  /**
   * User Registration
   */
  const register = async (name, email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { token: jwtToken, user: userData } = res.data;

      setToken(jwtToken);
      setUser(userData);
      localStorage.setItem('tradex_token', jwtToken);
      localStorage.setItem('tradex_user', JSON.stringify(userData));

      setLoading(false);
      return { success: true, user: userData };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.message || err.message || 'Registration failed.';
      setAuthError(message);
      return { success: false, error: message };
    }
  };

  /**
   * User Login
   */
  const login = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: jwtToken, user: userData } = res.data;

      setToken(jwtToken);
      setUser(userData);
      localStorage.setItem('tradex_token', jwtToken);
      localStorage.setItem('tradex_user', JSON.stringify(userData));

      setLoading(false);
      return { success: true, user: userData };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.message || err.message || 'Login failed.';
      setAuthError(message);
      return { success: false, error: message };
    }
  };

  /**
   * One-click demo login
   */
  const loginAsDemo = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      // Attempt login with demo student credentials
      const res = await api.post('/auth/login', {
        email: 'demo.student@tradex.college',
        password: 'password123',
      });
      const { token: jwtToken, user: userData } = res.data;
      setToken(jwtToken);
      setUser(userData);
      localStorage.setItem('tradex_token', jwtToken);
      localStorage.setItem('tradex_user', JSON.stringify(userData));
      setLoading(false);
      return { success: true, user: userData };
    } catch (err) {
      // If user doesn't exist yet, auto-register the demo student
      try {
        const regRes = await api.post('/auth/register', {
          name: 'Demo Student',
          email: 'demo.student@tradex.college',
          password: 'password123',
        });
        const { token: jwtToken, user: userData } = regRes.data;
        setToken(jwtToken);
        setUser(userData);
        localStorage.setItem('tradex_token', jwtToken);
        localStorage.setItem('tradex_user', JSON.stringify(userData));
        setLoading(false);
        return { success: true, user: userData };
      } catch (regErr) {
        setLoading(false);
        const msg = regErr.response?.data?.message || 'Demo login failed.';
        setAuthError(msg);
        return { success: false, error: msg };
      }
    }
  };

  /**
   * Logout
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    setAuthError(null);
    localStorage.removeItem('tradex_token');
    localStorage.removeItem('tradex_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        login,
        register,
        loginAsDemo,
        logout,
        loading,
        authError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
