import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { api, resetLocalComplaints } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('civic_ai_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('civic_ai_token') || null);
  const [loading, setLoading] = useState(true);

  // Restore authenticated session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem('civic_ai_token');
      if (storedToken) {
        try {
          const userData = await api.getMe();
          setUser(userData);
          localStorage.setItem('civic_ai_user', JSON.stringify(userData));
        } catch (error) {
          console.warn('[AuthContext] Token validation failed:', error.message);
          const savedUser = localStorage.getItem('civic_ai_user');
          if (savedUser && (error.name === 'TypeError' || error.message?.toLowerCase().includes('fetch') || error.message?.toLowerCase().includes('network'))) {
            try {
              setUser(JSON.parse(savedUser));
            } catch {
              localStorage.removeItem('civic_ai_token');
              localStorage.removeItem('civic_ai_user');
              resetLocalComplaints();
              setToken(null);
              setUser(null);
            }
          } else {
            localStorage.removeItem('civic_ai_token');
            localStorage.removeItem('civic_ai_user');
            resetLocalComplaints();
            setToken(null);
            setUser(null);
          }
        }
      } else {
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    };

    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.login(email, password);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await api.register(name, email, password);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('civic_ai_token');
    localStorage.removeItem('civic_ai_user');
    setToken(null);
    setUser(null);
  }, []);

  const clearSessionData = useCallback(() => {
    resetLocalComplaints();
    localStorage.removeItem('civic_ai_notifications');
    window.location.reload();
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: !!user && !!token,
    role: user?.role || null,
    department: user?.department || null,
    loading,
    login,
    register,
    logout,
    clearSessionData
  }), [user, token, loading, login, register, logout, clearSessionData]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
