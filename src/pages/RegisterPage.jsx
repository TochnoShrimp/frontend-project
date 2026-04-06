// src/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import './AuthPages.css';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  
  const [formData, setFormData] = useState({
    login: '',
    email: '',
    password: '',
    passwordConfirm: '',
    first_name: '',
    last_name: '',
    patronymic: '',
    phone: '',
    city: 'Самара',
    street: '',
    house: '',
    apartment: '',
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  
  // Состояния для согласий
  const [consentPersonalData, setConsentPersonalData] = useState(false);
  const [consentRules, setConsentRules] = useState(false);

  // Форматирование номера телефона
  const formatPhoneNumber = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) return '';
    const limited = cleaned.slice(0, 11);
    
    if (limited.length === 0) return '';
    if (limited.length <= 1) return `+${limited}`;
    if (limited.length <= 4) return `+${limited.slice(0, 1)} (${limited.slice(1)}`;
    if (limited.length <= 7) return `+${limited.slice(0, 1)} (${limited.slice(1, 4)}) ${limited.slice(4)}`;
    if (limited.length <= 9) return `+${limited.slice(0, 1)} (${limited.slice(1, 4)}) ${limited.slice(4, 7)}-${limited.slice(7)}`;
    return `+${limited.slice(0, 1)} (${limited.slice(1, 4)}) ${limited.slice(4, 7)}-${limited.slice(7, 9)}-${limited.slice(9, 11)}`;
  };

  // Валидация номера телефона
  const validatePhoneNumber = (phone) => {
    if (!phone) return true;
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 11) return 'Номер телефона должен содержать 11 цифр';
    if (digits.startsWith('7') || digits.startsWith('8')) {
      const secondDigit = digits[1];
      if (['0', '1', '2', '3', '4', '5'].includes(secondDigit)) {
        return 'Введите корректный российский номер телефона';
      }
    }
    return true;
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData(prev => ({ ...prev, phone: formatted }));
    const validationResult = validatePhoneNumber(formatted);
    setPhoneError(validationResult !== true ? validationResult : '');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    // Логин
    if (!formData.login || formData.login.length < 3) {
      setError('Логин должен быть не менее 3 символов');
      return false;
    }
    if (formData.login.length > 30) {
      setError('Логин не должен превышать 30 символов');
      return false;
    }
    
    // Email
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Введите корректный email');
      return false;
    }
    
    // Пароль
    if (!formData.password || formData.password.length < 6) {
      setError('Пароль должен быть не менее 6 символов');
      return false;
    }
    if (formData.password.length > 50) {
      setError('Пароль не должен превышать 50 символов');
      return false;
    }
    
    // Сложность пароля
    const passwordStrength = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordStrength.test(formData.password)) {
      setError('Пароль должен содержать хотя бы одну заглавную букву, одну строчную букву и одну цифру');
      return false;
    }
    
    if (formData.password !== formData.passwordConfirm) {
      setError('Пароли не совпадают');
      return false;
    }
    
    // Имя
    const nameRegex = /^[а-яА-ЯёЁa-zA-Z\s-]+$/;
    if (formData.first_name && !nameRegex.test(formData.first_name)) {
      setError('Имя может содержать только буквы, пробелы и дефисы');
      return false;
    }
    
    // Фамилия
    if (formData.last_name && !nameRegex.test(formData.last_name)) {
      setError('Фамилия может содержать только буквы, пробелы и дефисы');
      return false;
    }
    
    // Телефон
    const phoneValidation = validatePhoneNumber(formData.phone);
    if (phoneValidation !== true) {
      setError(phoneValidation);
      return false;
    }
    if (phoneError) {
      setError(phoneError);
      return false;
    }
    
    // Согласия
    if (!consentPersonalData) {
      setError('Необходимо дать согласие на обработку персональных данных');
      return false;
    }
    if (!consentRules) {
      setError('Необходимо согласиться с правилами пользования сервисом');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const { passwordConfirm, ...userData } = formData;
      await register(userData);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Регистрация</h2>
        
        {error && <div className="auth-error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <Input
            label="Логин *"
            name="login"
            value={formData.login}
            onChange={handleChange}
            placeholder="Придумайте логин (от 3 до 30 символов)"
            required
            maxLength={30}
          />
          
          <Input
            type="email"
            label="Email *"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Ваш email"
            required
            maxLength={100}
          />
          
          <Input
            type="password"
            label="Пароль *"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Минимум 6 символов, буквы разного регистра и цифры"
            required
            maxLength={50}
          />
          
          <Input
            type="password"
            label="Подтверждение пароля *"
            name="passwordConfirm"
            value={formData.passwordConfirm}
            onChange={handleChange}
            placeholder="Повторите пароль"
            required
          />
          
          <Input
            label="Имя"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            placeholder="Ваше имя"
            maxLength={50}
          />
          
          <Input
            label="Фамилия"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            placeholder="Ваша фамилия"
            maxLength={50}
          />
          
          <Input
            label="Отчество"
            name="patronymic"
            value={formData.patronymic}
            onChange={handleChange}
            placeholder="Отчество"
            maxLength={50}
          />
          
          <Input
            label="Телефон"
            name="phone"
            value={formData.phone}
            onChange={handlePhoneChange}
            placeholder="+7 (XXX) XXX-XX-XX"
            error={phoneError}
          />
          
          <Input
            label="Город"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="Город"
            maxLength={100}
          />
          
          <Input
            label="Улица"
            name="street"
            value={formData.street}
            onChange={handleChange}
            placeholder="Улица"
            maxLength={255}
          />
          
          <Input
            label="Дом"
            name="house"
            value={formData.house}
            onChange={handleChange}
            placeholder="Дом"
            maxLength={50}
          />
          
          <Input
            label="Квартира"
            name="apartment"
            value={formData.apartment}
            onChange={handleChange}
            placeholder="Квартира"
            maxLength={50}
          />
          
          <div className="consent-checkboxes">
            <label className="consent-label">
              <input
                type="checkbox"
                checked={consentPersonalData}
                onChange={(e) => setConsentPersonalData(e.target.checked)}
                required
              />
              <span>
                Я даю согласие на обработку моих персональных данных в соответствии с{' '}
                <Link to="/privacy-policy" target="_blank">Политикой обработки персональных данных</Link>
              </span>
            </label>
            
            <label className="consent-label">
              <input
                type="checkbox"
                checked={consentRules}
                onChange={(e) => setConsentRules(e.target.checked)}
                required
              />
              <span>
                Я соглашаюсь с{' '}
                <Link to="/terms" target="_blank">Правилами пользования сервисом</Link>
              </span>
            </label>
          </div>
          
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </Button>
        </form>
        
        <div className="auth-footer">
          <p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
