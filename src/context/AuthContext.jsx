// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authAPI } from '../api/auth';
import api from '../api/client';

// Убираем неиспользуемую переменную API_URL
// const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('access_token'));

  // Используем useCallback для мемоизации функции
  const loadUser = useCallback(async () => {
    try {
      const userData = await authAPI.getProfile();
      setUser(userData);
    } catch (error) {
      console.error('Failed to load user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  }, []); // Пустой массив зависимостей, так как функция не зависит от внешних переменных

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token, loadUser]); // Добавляем loadUser в зависимости

  const login = async (login, password) => {
    console.log('🔍 login вызван');
    const data = await authAPI.login(login, password);
    localStorage.setItem('access_token', data.token);
    localStorage.setItem('user', JSON.stringify({
      id: data.id,
      login: data.login,
      role: data.role,
    }));
    setToken(data.token);
    setUser(data);
    return data;
  };

  const register = async (userData) => {
    const data = await authAPI.register(userData);
    localStorage.setItem('access_token', data.token);
    localStorage.setItem('user', JSON.stringify({
      id: data.id,
      login: data.login,
      role: 'user',
    }));
    setToken(data.token);
    setUser(data);
    return data;
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await api.put('/profile', {
        current_password: currentPassword,
        new_password: newPassword
      });
      return response.data;
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  };

  const forgotPassword = async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  };

  const verifyResetCode = async (email, code) => {
    try {
      const response = await api.post('/auth/verify-reset-code', { email, code });
      return response.data;
    } catch (error) {
      console.error('Verify code error:', error);
      throw error;
    }
  };

  const resetPassword = async (email, code, newPassword) => {
    try {
      const response = await api.post('/auth/reset-password', { 
        email, 
        code, 
        new_password: newPassword 
      });
      return response.data;
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setToken(null);
  };

  const updateProfile = async (updates) => {
    const updated = await authAPI.updateProfile(updates);
    setUser(updated);
    return updated;
  };

  const uploadAvatar = async (file) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await api.post('/upload/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setUser(prev => ({ ...prev, avatar_url: response.data.avatar_url }));
      return response.data;
    } catch (error) {
      console.error('Upload avatar error:', error);
      throw error;
    }
  };

  const deleteAvatar = async () => {
    try {
      const response = await api.delete('/upload/avatar');
      setUser(prev => ({ ...prev, avatar_url: null }));
      return response.data;
    } catch (error) {
      console.error('Delete avatar error:', error);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    uploadAvatar,
    deleteAvatar,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    verifyResetCode,
    resetPassword,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
