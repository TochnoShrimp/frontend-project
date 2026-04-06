// src/components/incidents/PhotoGallery.jsx
import React, { useState, useEffect } from 'react';
import './PhotoGallery.css';

const PhotoGallery = ({ photos }) => {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [normalizedPhotos, setNormalizedPhotos] = useState([]);

  // Нормализация фото из разных форматов
  const normalizePhotos = (photosData) => {
    if (!photosData) return [];
    
    // Если это массив строк URL
    if (Array.isArray(photosData) && photosData.every(p => typeof p === 'string')) {
      return photosData;
    }
    
    // Если это массив объектов от PhotoUpload (с полями url или preview)
    if (Array.isArray(photosData)) {
      const urls = photosData.map(photo => {
        // Если есть url (после загрузки на сервер)
        if (photo.url) return photo.url;
        // Если есть preview (локальное превью)
        if (photo.preview) return photo.preview;
        // Если это просто строка
        if (typeof photo === 'string') return photo;
        return null;
      }).filter(url => url !== null);
      
      if (urls.length > 0) return urls;
    }
    
    // Если это строка JSON
    if (typeof photosData === 'string') {
      try {
        const parsed = JSON.parse(photosData);
        return normalizePhotos(parsed);
      } catch (e) {
        // Если не JSON, возможно это один URL
        return photosData ? [photosData] : [];
      }
    }
    
    // Если это объект с полем urls
    if (photosData.urls && Array.isArray(photosData.urls)) {
      return photosData.urls;
    }
    
    return [];
  };

  useEffect(() => {
    const normalized = normalizePhotos(photos);
    console.log('PhotoGallery - исходные фото:', photos);
    console.log('PhotoGallery - нормализованные фото:', normalized);
    setNormalizedPhotos(normalized);
    if (normalized.length > 0) {
      setSelectedPhoto(normalized[0]);
    }
  }, [photos]);

  if (!normalizedPhotos || normalizedPhotos.length === 0) {
    return (
      <div className="photo-gallery-empty">
        <p>Нет фотографий</p>
      </div>
    );
  }

  const handlePhotoError = (e, photoUrl) => {
    console.error('Ошибка загрузки фото:', photoUrl);
    e.target.src = '/placeholder-image.jpg';
    e.target.onerror = null;
  };

  return (
    <div className="photo-gallery">
      {/* Главное фото */}
      {selectedPhoto && (
        <div className="main-photo">
          <img 
            src={selectedPhoto} 
            alt="Фото инцидента" 
            onClick={() => window.open(selectedPhoto, '_blank')}
            onError={(e) => handlePhotoError(e, selectedPhoto)}
            style={{ 
              cursor: 'pointer', 
              maxWidth: '100%', 
              maxHeight: '400px', 
              objectFit: 'contain',
              borderRadius: '8px'
            }}
          />
        </div>
      )}
      
      {/* Миниатюры */}
      {normalizedPhotos.length > 1 && (
        <div className="photo-thumbnails">
          {normalizedPhotos.map((photo, index) => (
            <div 
              key={index}
              className={`thumbnail ${selectedPhoto === photo ? 'active' : ''}`}
              onClick={() => setSelectedPhoto(photo)}
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '8px',
                overflow: 'hidden',
                cursor: 'pointer',
                border: selectedPhoto === photo ? '2px solid #2563eb' : '2px solid #e5e7eb',
                transition: 'all 0.2s ease'
              }}
            >
              <img 
                src={photo} 
                alt={`Фото ${index + 1}`}
                onError={(e) => handlePhotoError(e, photo)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            </div>
          ))}
        </div>
      )}
      
      <div className="photos-count">
        Всего фото: {normalizedPhotos.length}
      </div>
    </div>
  );
};

export default PhotoGallery;