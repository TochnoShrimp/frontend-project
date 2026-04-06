// src/routes.js
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Страницы
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import IncidentsPage from './pages/IncidentsPage';
import IncidentCreatePage from './pages/IncidentCreatePage';
import IncidentDetailPage from './pages/IncidentDetailPage';
import AdminPage from './pages/AdminPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';

// Компонент для защиты маршрутов
const PrivateRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  
  if (loading) {
    return <div>Загрузка...</div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (adminOnly && !isAdmin) {
    return <Navigate to="/profile" />;
  }
  
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Публичные маршруты */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      
      {/* Защищенные маршруты */}
      <Route path="/profile" element={
        <PrivateRoute>
          <ProfilePage />
        </PrivateRoute>
      } />
      
      <Route path="/incidents" element={
        <PrivateRoute>
          <IncidentsPage />
        </PrivateRoute>
      } />
      
      <Route path="/incidents/create" element={
        <PrivateRoute>
          <IncidentCreatePage />
        </PrivateRoute>
      } />
      
      <Route path="/incidents/:id" element={
        <PrivateRoute>
          <IncidentDetailPage />
        </PrivateRoute>
      } />
      
      <Route path="/admin" element={
        <PrivateRoute adminOnly>
          <AdminPage />
        </PrivateRoute>
      } />
      
      {/* Редирект на профиль по умолчанию */}
      <Route path="/" element={<Navigate to="/profile" />} />
    </Routes>
  );
};

export default AppRoutes;
