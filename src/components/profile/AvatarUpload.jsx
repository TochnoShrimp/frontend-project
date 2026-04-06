// src/components/profile/AvatarUpload.jsx
import React, { useRef, useState } from 'react';
import api from '../../api/client';
import './AvatarUpload.css';

const AvatarUpload = ({ avatarUrl, onUpload, onDelete, isUploading }) => {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [localUploading, setLocalUploading] = useState(false);

  const validateImageFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      alert('Поддерживаются только JPEG, PNG, GIF и WEBP форматы');
      return false;
    }

    if (file.size > maxSize) {
      alert('Размер файла не должен превышать 5MB');
      return false;
    }

    return true;
  };

  const uploadAvatarToServer = async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    
    try {
      const response = await api.post('/upload/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data.avatar_url;
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error(error.response?.data?.error || 'Не удалось загрузить аватар');
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!validateImageFile(file)) return;

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload to server
    setLocalUploading(true);
    try {
      const uploadedUrl = await uploadAvatarToServer(file);
      onUpload(uploadedUrl);
    } catch (error) {
      alert(error.message);
      setPreviewUrl(null);
    } finally {
      setLocalUploading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDelete = async () => {
    if (window.confirm('Вы уверены, что хотите удалить аватар?')) {
      try {
        await api.delete('/upload/avatar');
        onDelete();
        setPreviewUrl(null);
      } catch (error) {
        alert('Не удалось удалить аватар');
      }
    }
  };

  const displayUrl = previewUrl || avatarUrl;

  return (
    <div className="avatar-upload">
      <div className="avatar-wrapper">
        {displayUrl ? (
          <img src={displayUrl} alt="Avatar" className="avatar-image" />
        ) : (
          <div className="avatar-placeholder">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        )}
        
        {(isUploading || localUploading) && (
          <div className="avatar-uploading-overlay">
            <div className="spinner"></div>
          </div>
        )}
        
        <div className="avatar-actions">
          <button 
            className="avatar-action-btn upload-btn"
            onClick={handleClick}
            disabled={isUploading || localUploading}
            title="Загрузить аватар"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 19v2a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-2" />
              <path d="M12 3v12m-4-4 4 4 4-4" />
            </svg>
          </button>
          
          {avatarUrl && (
            <button 
              className="avatar-action-btn delete-btn"
              onClick={handleDelete}
              disabled={isUploading || localUploading}
              title="Удалить аватар"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default AvatarUpload;
