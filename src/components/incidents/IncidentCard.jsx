// src/components/incidents/IncidentCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDate } from '../../utils/formatters';
import './IncidentCard.css';

const IncidentCard = ({ incident, onClick }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick(incident);
    } else {
      navigate(`/incidents/${incident.id}`);
    }
  };

  // Получаем первое фото для превью
  const firstPhoto = incident.photos && incident.photos.length > 0 
    ? incident.photos[0] 
    : null;
    
  const photosCount = incident.photos?.length || 0;

  return (
    <div className="incident-card" onClick={handleClick}>
      <div className="incident-card-content">
        {firstPhoto && (
          <div className="incident-card-photo">
            <img src={firstPhoto} alt={incident.title} />
            {photosCount > 1 && (
              <div className="photo-count-badge">
                +{photosCount - 1}
              </div>
            )}
          </div>
        )}
        
        <div className="incident-card-info">
          <div className="incident-header">
            <h3 className="incident-title">{incident.title}</h3>
            <StatusBadge status={incident.status} />
          </div>
          
          <div className="incident-meta">
            <span className="incident-date">{formatDate(incident.created_at)}</span>
            <span className="incident-id">#{incident.id}</span>
          </div>
          
          <div className="incident-address">
            {incident.address_text || 'Адрес не указан'}
          </div>
          
          <div className="incident-footer">
            <span className="incident-rubric">Рубрика #{incident.rubric_id}</span>
            {photosCount > 0 && (
              <span className="incident-photos-count">
                📸 {photosCount} {photosCount === 1 ? 'фото' : 'фото'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentCard;
