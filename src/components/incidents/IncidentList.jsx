// src/components/incidents/IncidentList.jsx
import React from 'react';
import IncidentCard from './IncidentCard';
import Button from '../common/Button';
import './IncidentList.css';

const IncidentList = ({ 
  incidents, 
  loading, 
  error, 
  onRetry,
  emptyMessage = 'Заявок пока нет',
  onIncidentClick,
}) => {
  if (loading) {
    return (
      <div className="incident-list-loading">
        <div className="spinner"></div>
        <p>Загрузка заявок...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="incident-list-error">
        <p className="error-message">{error}</p>
        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Повторить
          </Button>
        )}
      </div>
    );
  }

  if (!incidents || incidents.length === 0) {
    return (
      <div className="incident-list-empty">
        <p>{emptyMessage}</p>
        <Button variant="primary" onClick={() => window.location.href = '/incidents/create'}>
          Создать первую заявку
        </Button>
      </div>
    );
  }

  return (
    <div className="incident-list">
      {incidents.map(incident => (
        <IncidentCard 
          key={incident.id} 
          incident={incident}
          onClick={onIncidentClick}
        />
      ))}
    </div>
  );
};

export default IncidentList;
