// src/components/incidents/PhotoUpload.jsx
import React, { useState, useRef } from 'react';
import api from '../../api/client';
import './PhotoUpload.css';

const PhotoUpload = ({ photos = [], onChange, maxPhotos = 5 }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      alert('Поддерживаются только JPEG, PNG, GIF и WEBP форматы');
      return false;
    }

    if (file.size > maxSize) {
      alert(`Размер файла ${file.name} превышает 10MB`);
      return false;
    }

    return true;
  };

  const uploadPhotoToServer = async (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    
    try {
      const response = await api.post('/upload/photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // Увеличиваем таймаут для загрузки больших файлов
        timeout: 60000,
      });
      
      return response.data.url;
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error(error.response?.data?.error || 'Не удалось загрузить фото');
    }
  };

  const handleFiles = async (files) => {
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(validateFile);
    
    if (photos.length + validFiles.length > maxPhotos) {
      alert(`Можно добавить не более ${maxPhotos} фотографий`);
      return;
    }

    setUploading(true);
    
    // Создаем объекты фото с превью
    const newPhotos = [...photos];
    
    for (const file of validFiles) {
      const previewUrl = URL.createObjectURL(file);
      
      const photoObj = {
        id: `photo_${Date.now()}_${Math.random()}`,
        file: file,
        preview: previewUrl,
        uploading: true,
        uploaded: false,
        error: false,
      };
      
      newPhotos.push(photoObj);
      onChange([...newPhotos]);
      
      // Загружаем на сервер
      try {
        const uploadedUrl = await uploadPhotoToServer(file);
        
        // Обновляем фото с URL сервера
        const updatedPhotos = newPhotos.map(photo => 
          photo.id === photoObj.id 
            ? { ...photo, uploading: false, uploaded: true, url: uploadedUrl, preview: uploadedUrl }
            : photo
        );
        onChange(updatedPhotos);
        
      } catch (error) {
        // Отмечаем ошибку
        const errorPhotos = newPhotos.map(photo =>
          photo.id === photoObj.id
            ? { ...photo, uploading: false, uploaded: false, error: true, errorMessage: error.message }
            : photo
        );
        onChange(errorPhotos);
      }
    }
    
    setUploading(false);
  };

  const handleFileSelect = (e) => {
    handleFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const removePhoto = (photoId) => {
    const updatedPhotos = photos.filter(photo => photo.id !== photoId);
    onChange(updatedPhotos);
    
    // Очищаем URL превью для предотвращения утечки памяти
    const removedPhoto = photos.find(photo => photo.id === photoId);
    if (removedPhoto?.preview && removedPhoto.preview.startsWith('blob:')) {
      URL.revokeObjectURL(removedPhoto.preview);
    }
  };

  const handleRetry = (photoId) => {
    const photo = photos.find(p => p.id === photoId);
    if (photo && photo.file) {
      // Отмечаем как загружающийся
      const updatedPhotos = photos.map(p =>
        p.id === photoId ? { ...p, uploading: true, error: false } : p
      );
      onChange(updatedPhotos);
      
      // Повторная загрузка
      uploadPhotoToServer(photo.file)
        .then((uploadedUrl) => {
          const finalPhotos = updatedPhotos.map(p =>
            p.id === photoId 
              ? { ...p, uploading: false, uploaded: true, url: uploadedUrl, preview: uploadedUrl, error: false }
              : p
          );
          onChange(finalPhotos);
        })
        .catch((error) => {
          const errorPhotos = updatedPhotos.map(p =>
            p.id === photoId 
              ? { ...p, uploading: false, uploaded: false, error: true, errorMessage: error.message }
              : p
          );
          onChange(errorPhotos);
        });
    }
  };

  return (
    <div className="photo-upload">
      <div
        className={`upload-area ${dragOver ? 'drag-over' : ''} ${uploading ? 'uploading' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          disabled={uploading}
          style={{ display: 'none' }}
        />
        <div className="upload-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 16v-4m0 0V8m0 4h4m-4 0H8" />
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          </svg>
        </div>
        <div className="upload-text">
          <p>{uploading ? 'Загрузка фотографий...' : 'Нажмите или перетащите фотографии'}</p>
          <p className="upload-hint">Максимум {maxPhotos} фото, до 10MB каждое</p>
        </div>
      </div>

      {photos.length > 0 && (
        <div className="photos-grid">
          {photos.map((photo) => (
            <div key={photo.id} className={`photo-item ${photo.error ? 'error' : ''}`}>
              <img 
                src={photo.preview} 
                alt="Upload preview"
                className="photo-preview"
              />
              {photo.uploading && (
                <div className="photo-overlay uploading">
                  <div className="spinner"></div>
                  <span className="upload-status">Загрузка...</span>
                </div>
              )}
              {photo.error && (
                <div className="photo-overlay error">
                  <div className="error-message-small">{photo.errorMessage || 'Ошибка загрузки'}</div>
                  <button 
                    className="retry-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRetry(photo.id);
                    }}
                  >
                    Повторить
                  </button>
                </div>
              )}
              {!photo.uploading && !photo.error && photo.uploaded && (
                <div className="photo-overlay success">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
              )}
              <button 
                className="remove-photo"
                onClick={(e) => {
                  e.stopPropagation();
                  removePhoto(photo.id);
                }}
                disabled={photo.uploading}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;
