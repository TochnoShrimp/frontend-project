// src/pages/IncidentCreatePage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIncidents } from '../hooks/useIncidents';
import { useRubrics } from '../hooks/useRubrics';
import IncidentMap from '../components/incidents/IncidentMap';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import PhotoUpload from '../components/incidents/PhotoUpload';
import api from '../api/client'; // Используем api клиент
import './IncidentCreatePage.css';

const IncidentCreatePage = () => {
  const navigate = useNavigate();
  const { createIncident } = useIncidents();
  const { rubrics, loading: rubricsLoading } = useRubrics();
  
  const [formData, setFormData] = useState({
    rubric_id: '',
    title: '',
    description: '',
  });
  
  const [location, setLocation] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLocationSelect = (locationData) => {
    setLocation(locationData);
  };

  const handlePhotosChange = (newPhotos) => {
    setPhotos(newPhotos);
  };

  /**
   * Загрузка одного фото на сервер
   * Использует эндпоинт /upload/photo (как для аватарок)
   */
  const uploadPhotoToServer = async (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    
    try {
      const response = await api.post('/upload/photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 секунд на загрузку
      });
      
      console.log('Upload response:', response.data);
      return response.data.url;
    } catch (error) {
      console.error('Upload error details:', error);
      console.error('Error response:', error.response?.data);
      throw new Error(error.response?.data?.error || 'Не удалось загрузить фото');
    }
  };

  /**
   * Загрузка всех фото
   */
  const uploadAllPhotos = async (photosList) => {
    const newPhotos = photosList.filter(photo => photo.file && !photo.uploaded);
    
    if (newPhotos.length === 0) {
      return photosList.filter(p => p.url).map(p => p.url);
    }
    
    const results = [];
    const errors = [];
    
    for (const photo of newPhotos) {
      try {
        const url = await uploadPhotoToServer(photo.file);
        results.push({ ...photo, url, uploaded: true, error: false });
        
        // Обновляем состояние после каждой успешной загрузки
        const updatedPhotos = photosList.map(p => 
          p.id === photo.id ? { ...p, url, uploaded: true, error: false } : p
        );
        setPhotos(updatedPhotos);
        
      } catch (err) {
        errors.push({ ...photo, error: true, errorMessage: err.message });
        const errorPhotos = photosList.map(p =>
          p.id === photo.id ? { ...p, error: true, errorMessage: err.message } : p
        );
        setPhotos(errorPhotos);
      }
    }
    
    // Возвращаем все успешно загруженные URL
    const allPhotos = [...photosList, ...results];
    return allPhotos
      .filter(p => p.url && !p.error)
      .map(p => p.url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Валидация
    if (!formData.rubric_id) {
      setError('Выберите категорию');
      return;
    }
    
    if (!formData.title || formData.title.length < 3) {
      setError('Заголовок должен быть не менее 3 символов');
      return;
    }
    
    if (!formData.description || formData.description.length < 5) {
      setError('Описание должно быть не менее 5 символов');
      return;
    }
    
    if (!location) {
      setError('Укажите место на карте');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Сначала загружаем фото
      let photoUrls = [];
      if (photos.length > 0) {
        setUploadingPhotos(true);
        photoUrls = await uploadAllPhotos(photos);
        setUploadingPhotos(false);
      }
      
      console.log('Uploaded photo URLs:', photoUrls);

      const incidentData = {
        rubric_id: parseInt(formData.rubric_id),
        title: formData.title,
        description: formData.description,
        lat: location.lat,
        lng: location.lng,
        address_text: location.address || null,
        photos: photoUrls,
      };

      const result = await createIncident(incidentData);
      
      alert(`Заявка #${result.id} успешно создана!`);
      navigate('/incidents');
      
    } catch (err) {
      console.error('Create incident error:', err);
      setError(err.response?.data?.error || err.message || 'Не удалось создать заявку');
      setUploadingPhotos(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="incident-create-page">
      <h1>Создание заявки</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="incident-form">
        <div className="form-group">
          <label>Категория *</label>
          <select
            value={formData.rubric_id}
            onChange={(e) => setFormData({ ...formData, rubric_id: e.target.value })}
            disabled={rubricsLoading}
            required
          >
            <option value="" disabled>
              {rubricsLoading ? 'Загрузка...' : 'Выберите категорию'}
            </option>
            {rubrics.map(rubric => (
              <option key={rubric.id} value={rubric.id}>
                {rubric.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label>Заголовок *</label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Кратко опишите проблему"
            maxLength={200}
            required
          />
          <div className="hint">{formData.title.length}/200</div>
        </div>
        
        <div className="form-group">
          <label>Описание *</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Подробно опишите проблему"
            rows={4}
            required
            minLength={5}
          />
          <div className="hint">{formData.description.length}/1000 (мин. 5 символов)</div>
        </div>
        
        <div className="form-group">
          <label>Место на карте *</label>
          <IncidentMap onLocationSelect={handleLocationSelect} />
        </div>
        
        <div className="form-group">
          <label>Фотографии</label>
          <PhotoUpload 
            photos={photos}
            onChange={handlePhotosChange}
            maxPhotos={5}
          />
          <div className="hint">
            Можно добавить до 5 фотографий. Поддерживаются форматы: JPG, PNG, GIF, WEBP (макс. 10MB каждый)
          </div>
        </div>
        
        <div className="form-actions">
          <Button 
            type="submit" 
            disabled={loading || uploadingPhotos}
          >
            {loading || uploadingPhotos ? 'Отправка...' : 'Отправить заявку'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/incidents')}>
            Отмена
          </Button>
        </div>
      </form>
    </div>
  );
};

export default IncidentCreatePage;
