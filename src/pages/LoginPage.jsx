// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ForgotPasswordModal from '../components/auth/ForgotPasswordModal';
import './AuthPages.css';

const LoginPage = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  
  const { login: loginUser } = useAuth();
  const navigate = useNavigate();

  console.log('🟢 LoginPage рендерится'); // 👈 Отладка

  const handleSubmit = async () => {
    console.log('🔵 handleSubmit вызван'); // 👈 Отладка
    
    if (!login || !password) {
      console.log('🔴 Пустые поля'); // 👈 Отладка
      setError('Введите логин и пароль');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await loginUser(login, password);
      
      if (result.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Неверный логин или пароль');
    } finally {
      setLoading(false);
    }
  };

  // Обработчик нажатия Enter
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Вход в систему</h2>
        
        {error && <div className="auth-error">{error}</div>}
        
        {/* Убираем <form> - используем div */}
        <div>
          <Input
            label="Логин или Email"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Введите логин или email"
            required
          />
          
          <Input
            type="password"
            label="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Введите пароль"
            required
          />
          
          <div className="forgot-password-link">
            <button 
              type="button" 
              className="link-button"
              onClick={() => setShowForgotPassword(true)}
            >
              Забыли пароль?
            </button>
          </div>
          
          <Button 
            onClick={handleSubmit}
            fullWidth 
            disabled={loading}
          >
            {loading ? 'Вход...' : 'Войти'}
          </Button>
        </div>
        
        <div className="auth-footer">
          <p>Еще нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>
        </div>
        
        <div className="test-credentials">
          <p>Тестовые данные:</p>
          <p><strong>Пользователь:</strong> login: user, пароль: user123</p>
          <p><strong>Администратор:</strong> login: Admin, пароль: AdminSuperSecurePassword2024!@#$%</p>
        </div>
      </div>

      <ForgotPasswordModal 
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />
    </div>
  );
};

export default LoginPage;
