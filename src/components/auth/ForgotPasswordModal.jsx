// src/components/auth/ForgotPasswordModal.jsx
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';
import './ForgotPasswordModal.css';

const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const { forgotPassword, verifyResetCode, resetPassword } = useAuth();
  
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError('Введите email');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await forgotPassword(email);
      setSuccess('Код восстановления отправлен на ваш email');
      setStep('verify');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при отправке кода');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    
    if (!code) {
      setError('Введите код подтверждения');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await verifyResetCode(email, code);
      setSuccess('Код подтвержден. Введите новый пароль');
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.error || 'Неверный код подтверждения');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (newPassword.length < 6) {
      setError('Пароль должен содержать не менее 6 символов');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await resetPassword(email, code, newPassword);
      setSuccess('Пароль успешно изменен!');
      
      // НЕ ЗАКРЫВАЕМ ОКНО СРАЗУ, а даем пользователю время увидеть сообщение
      // и закрываем только когда пользователь нажмет "Закрыть" или закроет окно
      
      // Очищаем форму и показываем кнопку для закрытия
      // Не закрываем автоматически!
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при сбросе пароля');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('request');
    setEmail('');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="forgot-password-modal-overlay" onClick={handleClose}>
      <div className="forgot-password-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Восстановление пароля</h3>
          <button className="close-btn" onClick={handleClose}>×</button>
        </div>
        
        {error && <div className="modal-error">{error}</div>}
        {success && <div className="modal-success">{success}</div>}
        
        {step === 'request' && (
          <form onSubmit={handleRequestReset}>
            <p className="modal-description">
              Введите email, указанный при регистрации. Мы отправим код для восстановления пароля.
            </p>
            
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.com"
              required
            />
            
            <div className="modal-actions">
              <Button type="submit" disabled={loading}>
                {loading ? 'Отправка...' : 'Отправить код'}
              </Button>
              <Button type="button" variant="outline" onClick={handleClose}>
                Отмена
              </Button>
            </div>
          </form>
        )}
        
        {step === 'verify' && (
          <form onSubmit={handleVerifyCode}>
            <p className="modal-description">
              Введите код подтверждения, отправленный на {email}
            </p>
            
            <Input
              label="Код подтверждения"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Введите 6-значный код"
              required
            />
            
            <div className="modal-actions">
              <Button type="submit" disabled={loading}>
                {loading ? 'Проверка...' : 'Подтвердить'}
              </Button>
              <Button type="button" variant="outline" onClick={handleClose}>
                Отмена
              </Button>
            </div>
            
            <div className="resend-code">
              <button 
                type="button" 
                className="link-button"
                onClick={handleRequestReset}
              >
                Отправить код повторно
              </button>
            </div>
          </form>
        )}
        
        {step === 'reset' && (
          <form onSubmit={handleResetPassword}>
            <p className="modal-description">
              Введите новый пароль для аккаунта {email}
            </p>
            
            <Input
              label="Новый пароль"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Минимум 6 символов"
              required
            />
            
            <Input
              label="Подтверждение пароля"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Повторите пароль"
              required
            />
            
            <div className="modal-actions">
              <Button type="submit" disabled={loading}>
                {loading ? 'Сохранение...' : 'Сохранить пароль'}
              </Button>
              <Button type="button" variant="outline" onClick={handleClose}>
                Отмена
              </Button>
            </div>
          </form>
        )}
        
        {/* Показываем кнопку закрытия отдельно после успешного сброса */}
        {success && step === 'reset' && (
          <div className="modal-actions" style={{ marginTop: '16px' }}>
            <Button type="button" variant="primary" onClick={handleClose} fullWidth>
              Закрыть и войти
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
