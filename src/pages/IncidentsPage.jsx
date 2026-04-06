// src/pages/IncidentsPage.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useIncidents } from '../hooks/useIncidents';
import IncidentList from '../components/incidents/IncidentList';
import Button from '../components/common/Button';
import './IncidentsPage.css';

const IncidentsPage = () => {
  const { incidents, loading, error, statistics, refresh } = useIncidents();
  const [filter, setFilter] = useState('all');

  const filteredIncidents = filter === 'all' 
    ? incidents 
    : incidents.filter(i => i.status === filter);

  // Подсчет общего количества фото
  const totalPhotos = incidents.reduce((sum, incident) => {
    return sum + (incident.photos?.length || 0);
  }, 0);

  const filters = [
    { value: 'all', label: 'Все', count: statistics.total },
    { value: 'active', label: 'Активные', count: statistics.active },
    { value: 'in_progress', label: 'В работе', count: statistics.inProgress },
    { value: 'resolved', label: 'Решённые', count: statistics.resolved },
    { value: 'rejected', label: 'Отклонённые', count: statistics.rejected },
  ];

  return (
    <div className="incidents-page">
      <div className="incidents-header">
        <div>
          <h1>Мои заявки</h1>
          <p className="incidents-subtitle">
            Всего заявок: {statistics.total}
          </p>
        </div>
        
        <Link to="/incidents/create">
          <Button>+ Новая заявка</Button>
        </Link>
      </div>

      <div className="incidents-filters">
        <div className="filter-buttons">
          {filters.map(f => (
            <button
              key={f.value}
              className={`filter-btn ${filter === f.value ? 'active' : ''}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label} {f.count > 0 && `(${f.count})`}
            </button>
          ))}
        </div>

        <Button variant="outline" onClick={refresh} className="refresh-btn">
          ↻ Обновить
        </Button>
      </div>

      {/* Статистика с фото */}
      <div className="incidents-stats-cards">
        <div className="stat-card">
          <div className="stat-icon total">📋</div>
          <div className="stat-info">
            <span className="stat-value">{statistics.total}</span>
            <span className="stat-label">Всего заявок</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon active">🟡</div>
          <div className="stat-info">
            <span className="stat-value">{statistics.active}</span>
            <span className="stat-label">Активные</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon progress">🔄</div>
          <div className="stat-info">
            <span className="stat-value">{statistics.inProgress}</span>
            <span className="stat-label">В работе</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon resolved">✅</div>
          <div className="stat-info">
            <span className="stat-value">{statistics.resolved}</span>
            <span className="stat-label">Решённые</span>
          </div>
        </div>
        
        {/* Карточка с количеством фото */}
        <div className="stat-card photo-stats">
          <div className="stat-icon photo">📸</div>
          <div className="stat-info">
            <span className="stat-value">{totalPhotos}</span>
            <span className="stat-label">Всего фото</span>
          </div>
        </div>
      </div>

      <IncidentList 
        incidents={filteredIncidents}
        loading={loading}
        error={error}
        onRetry={refresh}
        emptyMessage={
          filter === 'all' 
            ? 'У вас пока нет заявок' 
            : 'Заявок с таким статусом не найдено'
        }
      />
    </div>
  );
};

export default IncidentsPage;
