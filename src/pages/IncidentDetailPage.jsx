// src/pages/IncidentDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useIncidents } from '../hooks/useIncidents';
import { useRubrics } from '../hooks/useRubrics';
import StatusBadge from '../components/incidents/StatusBadge';
import Button from '../components/common/Button';
import './IncidentDetailPage.css';

const IncidentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getIncidentById } = useIncidents();
  const { rubrics } = useRubrics();
  
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    const loadIncident = async () => {
      try {
        setLoading(true);
        const data = await getIncidentById(parseInt(id));
        setIncident(data);
        
        if (data.photos && data.photos.length > 0) {
          setSelectedPhoto(data.photos[0]);
        }
      } catch (err) {
        setError('Не удалось загрузить заявку');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadIncident();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]); // 👈 Только id, без getIncidentById

  const getRubricName = (rubricId) => {
    const rubric = rubrics.find(r => r.id === rubricId);
    return rubric ? rubric.name : `ID: ${rubricId}`;
  };

  if (loading) return <div className="loading">Загрузка...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!incident) return <div className="error">Заявка не найдена</div>;

  return (
    <div className="incident-detail-page">
      <div className="incident-detail-header">
        <Button variant="outline" onClick={() => navigate('/incidents')}>
          ← Назад к списку
        </Button>
        <h1>Заявка #{incident.id}</h1>
      </div>

      <div className="incident-detail-card">
        {/* Галерея фото */}
        {incident.photos && incident.photos.length > 0 && (
          <div className="detail-section photos-section">
            <label>Фотографии</label>
            
            {/* Главное фото */}
            {selectedPhoto && (
              <div className="main-photo">
                <img 
                  src={selectedPhoto} 
                  alt="Главное фото" 
                  onClick={() => window.open(selectedPhoto, '_blank')}
                  style={{ cursor: 'pointer', maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }}
                />
              </div>
            )}
            
            {/* Миниатюры */}
            {incident.photos.length > 1 && (
              <div className="photo-thumbnails">
                {incident.photos.map((photo, index) => (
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
                      border: selectedPhoto === photo ? '2px solid #2563eb' : '2px solid transparent',
                    }}
                  >
                    <img src={photo} alt={`Фото ${index + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}
            
            <div className="photos-count" style={{ marginTop: '12px', fontSize: '13px', color: '#6b7280' }}>
              Всего фото: {incident.photos.length}
            </div>
          </div>
        )}

        <div className="detail-section">
          <div className="detail-row">
            <label>Статус:</label>
            <StatusBadge status={incident.status} />
          </div>

          <div className="detail-row">
            <label>Дата создания:</label>
            <span>{new Date(incident.created_at).toLocaleString()}</span>
          </div>

          <div className="detail-row">
            <label>Категория:</label>
            <span>{getRubricName(incident.rubric_id)}</span>
          </div>

          <div className="detail-row">
            <label>Заголовок:</label>
            <h2>{incident.title}</h2>
          </div>

          <div className="detail-row">
            <label>Описание:</label>
            <p className="description-text">{incident.description}</p>
          </div>

          {incident.address_text && (
            <div className="detail-row">
              <label>Адрес:</label>
              <span>{incident.address_text}</span>
            </div>
          )}

          <div className="detail-row">
            <label>Координаты:</label>
            <span>
              {incident.lat?.toFixed(6)}, {incident.lng?.toFixed(6)}
            </span>
          </div>
        </div>

        <div className="detail-actions">
          <Button variant="primary" onClick={() => navigate('/incidents')}>
            Вернуться к заявкам
          </Button>
        </div>
      </div>
    </div>
  );
};

export default IncidentDetailPage;
