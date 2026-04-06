// src/pages/ProfilePage.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../hooks/useIncidents';
import Button from '../components/common/Button';
import IncidentList from '../components/incidents/IncidentList';
import ProfileEditForm from '../components/profile/ProfileEditForm';
import AvatarUpload from '../components/profile/AvatarUpload';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, updateProfile, uploadAvatar, deleteAvatar } = useAuth();
  const { incidents, loading, statistics, refresh } = useIncidents();
  const [isEditing, setIsEditing] = useState(false);
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const recentIncidents = incidents.slice(0, 3);

  const handleEdit = () => setIsEditing(true);
  const handleCloseEdit = () => setIsEditing(false);
  
  const handleUpdateProfile = async (data) => {
    await updateProfile(data);
    setIsEditing(false);
  };

  const handleAvatarUpload = async (file) => {
    setIsUploading(true);
    try {
      await uploadAvatar(file);
    } catch (error) {
      console.error('Error uploading avatar:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAvatarDelete = async () => {
    if (window.confirm('Вы уверены, что хотите удалить аватар?')) {
      try {
        await deleteAvatar();
      } catch (error) {
        console.error('Error deleting avatar:', error);
      }
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-grid">
        {/* Левая колонка - информация о пользователе */}
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar-container">
              <AvatarUpload
                avatarUrl={user?.avatar_url}
                onUpload={handleAvatarUpload}
                onDelete={handleAvatarDelete}
                isUploading={isUploading}
              />
            </div>
            
            <h2 className="profile-name">
              {[user?.last_name, user?.first_name, user?.patronymic]
                .filter(Boolean)
                .join(' ') || user?.login}
            </h2>
            
            <div className="profile-login">@{user?.login}</div>
            <div className="profile-role">
              {user?.role === 'admin' ? 'Администратор' : 'Пользователь'}
            </div>
          </div>

          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-value">{statistics.total}</span>
              <span className="stat-label">Всего</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{statistics.active}</span>
              <span className="stat-label">Активных</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{statistics.resolved}</span>
              <span className="stat-label">Решено</span>
            </div>
          </div>

          <div className="profile-info">
            <div className="info-row">
              <span className="info-label">Email:</span>
              <span className="info-value">{user?.email || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Телефон:</span>
              <span className="info-value">{user?.phone || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Город:</span>
              <span className="info-value">{user?.city || 'Самара'}</span>
            </div>
            {user?.street && (
              <div className="info-row">
                <span className="info-label">Улица:</span>
                <span className="info-value">{user.street}</span>
              </div>
            )}
            {user?.house && (
              <div className="info-row">
                <span className="info-label">Дом:</span>
                <span className="info-value">{user.house}</span>
              </div>
            )}
            {user?.apartment && (
              <div className="info-row">
                <span className="info-label">Квартира:</span>
                <span className="info-value">{user.apartment}</span>
              </div>
            )}
            {user?.created_at && (
              <div className="info-row">
                <span className="info-label">На сайте с:</span>
                <span className="info-value">
                  {new Date(user.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
            )}
          </div>

          <Button onClick={handleEdit} fullWidth>
            Редактировать профиль
          </Button>

          {user?.role === 'admin' && (
            <Link to="/admin">
              <Button variant="primary" fullWidth style={{ marginTop: '10px' }}>
                Перейти в админ-панель
              </Button>
            </Link>
          )}
        </div>

        {/* Правая колонка - заявки */}
        <div className="profile-incidents">
          <div className="incidents-header">
            <h3>Мои заявки</h3>
            <Link to="/incidents/create">
              <Button>+ Новая заявка</Button>
            </Link>
          </div>

          <IncidentList 
            incidents={showAllIncidents ? incidents : recentIncidents}
            loading={loading}
            emptyMessage="У вас пока нет заявок"
          />

          {incidents.length > 3 && !showAllIncidents && (
            <Button 
              variant="outline" 
              onClick={() => setShowAllIncidents(true)}
              fullWidth
              style={{ marginTop: '10px' }}
            >
              Показать все ({incidents.length})
            </Button>
          )}

          {incidents.length > 0 && (
            <Link to="/incidents" className="view-all-link">
              Перейти ко всем заявкам →
            </Link>
          )}
        </div>
      </div>

      {/* Модальное окно редактирования */}
      {isEditing && (
        <ProfileEditForm
          user={user}
          onSave={handleUpdateProfile}
          onCancel={handleCloseEdit}
        />
      )}
    </div>
  );
};

export default ProfilePage;
