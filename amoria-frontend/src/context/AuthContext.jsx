import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import authApi from '../api/authApi';
import wsService from '../api/websocket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('letsmeet_user') || localStorage.getItem('amoria_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => api.getToken());
  const [isLoading, setIsLoading] = useState(true);

  // Sync token to WebSocket service
  useEffect(() => {
    if (token) {
      wsService.connect(token);
    } else {
      wsService.disconnect();
    }
  }, [token]);

  // Initial authentication check with backend /auth/me
  useEffect(() => {
    const verifySession = async () => {
      const storedToken = api.getToken();
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await authApi.getMe();
        if (res.success && res.data) {
          setUser(res.data);
          localStorage.setItem('letsmeet_user', JSON.stringify(res.data));
          localStorage.removeItem('amoria_user');
          setToken(storedToken);
        } else {
          // Token is invalid/expired
          api.clearAuth();
          setUser(null);
          setToken(null);
        }
      } catch (err) {
        console.warn('Session verification error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();
  }, []);

  // Listen to expired auth events dispatched from client.js
  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
      wsService.disconnect();
    };

    window.addEventListener('letsmeet_auth_expired', handleAuthExpired);
    window.addEventListener('amoria_auth_expired', handleAuthExpired);
    return () => {
      window.removeEventListener('letsmeet_auth_expired', handleAuthExpired);
      window.removeEventListener('amoria_auth_expired', handleAuthExpired);
    };
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    if (res.success && res.data?.accessToken) {
      const accessToken = res.data.accessToken;
      const userData = res.data.user || null;
      setToken(accessToken);
      setUser(userData);
      wsService.connect(accessToken);
      return { success: true, user: userData };
    }
    return {
      success: false,
      message: res.message || 'Login failed. Please check your credentials.',
      status: res.status,
    };
  };

  
  const loginWithOtp = async (phoneNumber, otp) => {
    const res = await authApi.verifyOtp(phoneNumber, otp);
    if (res.success && res.data && res.data.accessToken) {
      const accessToken = res.data.accessToken;
      const userData = res.data.user || null;
      setToken(accessToken);
      setUser(userData);
      wsService.connect(accessToken);
      return { success: true, user: userData };
    }
    return {
      success: false,
      message: res.message || 'OTP verification failed. Please try again.',
      status: res.status,
    };
  };

  const register = async (registrationData) => {
    const res = await authApi.register(registrationData);
    if (res.success && res.data?.accessToken) {
      const accessToken = res.data.accessToken;
      const userData = res.data.user || null;
      setToken(accessToken);
      setUser(userData);
      wsService.connect(accessToken);
      return { success: true, user: userData, token: accessToken };
    }
    return {
      success: false,
      message: res.message || 'Registration failed. Please check your information.',
      errors: res.errors,
      status: res.status,
    };
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      console.warn('Logout network error:', e);
    } finally {
      api.clearAuth();
      setUser(null);
      setToken(null);
      wsService.disconnect();
    }
  };

  const updateUser = useCallback((updatedFields) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedFields };
      localStorage.setItem('letsmeet_user', JSON.stringify(merged));
      localStorage.removeItem('amoria_user');
      return merged;
    });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.getMe();
      if (res.success && res.data) {
        setUser(res.data);
        localStorage.setItem('letsmeet_user', JSON.stringify(res.data));
        localStorage.removeItem('amoria_user');
        return res.data;
      }
    } catch (e) {
      console.warn('Failed to refresh user profile:', e);
    }
    return null;
  }, []);

  const userRoles = Array.isArray(user?.roles)
    ? user.roles
    : (typeof user?.role === 'string' ? [user.role] : []);
  const isAdmin =
    userRoles.includes('ROLE_ADMIN') ||
    userRoles.includes('ROLE_SUPER_ADMIN') ||
    user?.role === 'ROLE_ADMIN' ||
    user?.role === 'ROLE_SUPER_ADMIN';
  const isSuperAdmin =
    userRoles.includes('ROLE_SUPER_ADMIN') ||
    user?.role === 'ROLE_SUPER_ADMIN';

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isAdmin,
    isSuperAdmin,
    isLoading,
    login,
    loginWithOtp,
    register,
    logout,
    updateUser,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
