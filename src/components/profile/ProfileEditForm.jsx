// src/components/profile/ProfileEditForm.jsx
import React, { useState, useRef } from 'react';
import Button from '../common/Button';
import Input from '../common/Input';
import api from '../../api/client';
import './ProfileEditForm.css';

const ProfileEditForm = ({ user, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    patronymic: user?.patronymic || '',
    phone: user?.phone || '',
    city: user?.city || 'Самара',
    street: user?.street || '',
    house: user?.house || '',
    apartment: user?.apartment || '',
    avatar_url: user?.avatar_url || '',
  });
  
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar_url || '');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  const validatePhone = (phone) => {
    if (!phone) return true;
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length !== 11) return false;
    const firstDigit = digitsOnly[0];
    return firstDigit === '7' || firstDigit === '8';
  };

  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length === 0) return '';
    if (digits.length <= 1) return `+${digits}`;
    if (digits.length <= 4) return `+${digits.slice(0, 1)} (${digits.slice(1)}`;
    if (digits.length <= 7) return `+${digits.slice(0, 1)} (${digits.slice(1, 4)}) ${digits.slice(4)}`;
    if (digits.length <= 9) return `+${digits.slice(0, 1)} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    return `+${digits.slice(0, 1)} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (e) => {
    const rawValue = e.target.value;
    const formatted = formatPhone(rawValue);
    setFormData(prev => ({ ...prev, phone: formatted }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await api.post('/upload/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setFormData(prev => ({ ...prev, avatar_url: response.data.avatar_url }));
      setError('');
    } catch (err) {
      setError('Ошибка при загрузке аватара: ' + err.message);
      setAvatarPreview(user?.avatar_url || '');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = () => {
    setFormData(prev => ({ ...prev, avatar_url: '' }));
    setAvatarPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const changePassword = async () => {
    if (!passwordData.current_password) {
      setError('Введите текущий пароль');
      return false;
    }
    
    if (!passwordData.new_password || passwordData.new_password.length < 6) {
      setError('Новый пароль должен содержать не менее 6 символов');
      return false;
    }
    
    // Проверка сложности пароля
    const passwordStrength = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordStrength.test(passwordData.new_password)) {
      setError('Пароль должен содержать хотя бы одну заглавную букву, одну строчную букву и одну цифру');
      return false;
    }
    
    if (passwordData.new_password !== passwordData.confirm_password) {
      setError('Новый пароль и подтверждение не совпадают');
      return false;
    }
    
    setPasswordLoading(true);
    setError('');
    
    try {
      await api.put('/profile', {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      });
      
      setSuccess('Пароль успешно изменен!');
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
      
      setTimeout(() => setSuccess(''), 3000);
      return true;
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при смене пароля');
      return false;
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Валидация телефона
    if (formData.phone && !validatePhone(formData.phone)) {
      setError('Введите корректный номер телефона (например: +7 999 999-99-99)');
      return;
    }
    
    // Валидация имени
    const nameRegex = /^[а-яА-ЯёЁa-zA-Z\s-]+$/;
    if (formData.first_name && !nameRegex.test(formData.first_name)) {
      setError('Имя может содержать только буквы, пробелы и дефисы');
      return;
    }
    if (formData.last_name && !nameRegex.test(formData.last_name)) {
      setError('Фамилия может содержать только буквы, пробелы и дефисы');
      return;
    }
    
    // Смена пароля
    if (passwordData.current_password || passwordData.new_password || passwordData.confirm_password) {
      const passwordChanged = await changePassword();
      if (!passwordChanged) {
        return;
      }
    }
    
    const updates = Object.fromEntries(
      Object.entries(formData).filter(([_, value]) => value !== '')
    );
    
    if (Object.keys(updates).length === 0) {
      onCancel();
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      await onSave(updates);
      setSuccess('Данные успешно сохранены!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при сохранении');
    } finally {
      setLoading(false);
    }
  };

  const validateImageFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      return { 
        valid: false, 
        error: 'Поддерживаются только JPEG, PNG, GIF и WEBP форматы' 
      };
    }

    if (file.size > maxSize) {
      return { 
        valid: false, 
        error: `Размер файла не должен превышать 5MB` 
      };
    }

    return { valid: true };
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Редактировать профиль</h3>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        
        {error && <div className="modal-error">{error}</div>}
        {success && <div className="modal-success">{success}</div>}
        
        <form onSubmit={handleSubmit}>
          {/* Avatar Upload Section */}
          <div className="avatar-edit-section">
            <label className="avatar-label">Фото профиля</label>
            <div className="avatar-edit-container">
              <div className="avatar-preview">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar preview" className="avatar-preview-img" />
                ) : (
                  <div className="avatar-placeholder">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                )}
                {isUploadingAvatar && (
                  <div className="avatar-uploading-overlay">
                    <div className="spinner-small"></div>
                  </div>
                )}
              </div>
              
              <div className="avatar-edit-buttons">
                <Button
                  type="button"
                  variant="outline"
                  size="small"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                >
                  📁 Загрузить файл
                </Button>
                
                {avatarPreview && (
                  <Button
                    type="button"
                    variant="outline"
                    size="small"
                    onClick={handleRemoveAvatar}
                    disabled={isUploadingAvatar}
                  >
                    🗑️ Удалить
                  </Button>
                )}
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileSelect}
                style={{ display: 'none' }}
              />
            </div>
            
            <div className="avatar-url-option">
              <div className="or-divider">
                <span>или</span>
              </div>
              <Input
                label="URL аватара"
                name="avatar_url"
                value={formData.avatar_url}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
                disabled={isUploadingAvatar}
              />
            </div>
          </div>
          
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
            placeholder="+7 (999) 999-99-99"
            maxLength={18}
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
          
          <div className="password-change-section">
            <div className="section-divider">
              <span>Смена пароля</span>
            </div>
            
            <Input
              label="Текущий пароль"
              type="password"
              name="current_password"
              value={passwordData.current_password}
              onChange={handlePasswordChange}
              placeholder="Введите текущий пароль"
            />
            
            <Input
              label="Новый пароль"
              type="password"
              name="new_password"
              value={passwordData.new_password}
              onChange={handlePasswordChange}
              placeholder="Минимум 6 символов, буквы разного регистра и цифры"
              maxLength={50}
            />
            
            <Input
              label="Подтверждение пароля"
              type="password"
              name="confirm_password"
              value={passwordData.confirm_password}
              onChange={handlePasswordChange}
              placeholder="Повторите новый пароль"
            />
          </div>

          <div className="modal-actions">
            <Button type="submit" disabled={loading || isUploadingAvatar || passwordLoading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileEditForm;
