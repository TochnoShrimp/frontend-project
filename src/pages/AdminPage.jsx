// src/pages/AdminPage.jsx
import React, { useState, useEffect } from 'react';
import { incidentsAPI } from '../api/incidents';
import { rubricsAPI } from '../api/rubrics';
import Button from '../components/common/Button';
import StatusBadge from '../components/incidents/StatusBadge';
import PhotoGallery from '../components/incidents/PhotoGallery';
import './AdminPage.css';

const AdminPage = () => {
  const [incidents, setIncidents] = useState([]);
  const [rubrics, setRubrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
  });

  // Порядок статусов для проверки возможности изменения
  const statusOrder = {
    'active': 1,
    'in_progress': 2,
    'resolved': 3,
    'rejected': 3
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [incidentsData, rubricsData] = await Promise.all([
        incidentsAPI.getAllAdmin(),
        rubricsAPI.getAll(),
      ]);
      
      setIncidents(incidentsData);
      setRubrics(rubricsData);
      
      setStats({
        total: incidentsData.length,
        active: incidentsData.filter(i => i.status === 'active').length,
        inProgress: incidentsData.filter(i => i.status === 'in_progress').length,
        resolved: incidentsData.filter(i => i.status === 'resolved').length,
        rejected: incidentsData.filter(i => i.status === 'rejected').length,
      });
      
      setError('');
    } catch (err) {
      setError('Ошибка загрузки данных');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Проверка возможности изменения статуса
  const canChangeStatus = (currentStatus, newStatus) => {
    if (currentStatus === 'resolved' || currentStatus === 'rejected') {
      return false;
    }
    if (currentStatus === newStatus) {
      return false;
    }
    if (statusOrder[newStatus] < statusOrder[currentStatus]) {
      return false;
    }
    return true;
  };

  // Получение доступных статусов
  const getAvailableStatuses = (currentStatus) => {
    const allStatuses = [
      { key: 'active', label: 'Активна', className: 'active' },
      { key: 'in_progress', label: 'В работе', className: 'progress' },
      { key: 'resolved', label: 'Решена', className: 'resolved' },
      { key: 'rejected', label: 'Отклонить', className: 'rejected' }
    ];
    
    return allStatuses.filter(status => canChangeStatus(currentStatus, status.key));
  };

  const handleStatusChange = async (id, newStatus) => {
    const incident = incidents.find(i => i.id === id);
    
    if (!canChangeStatus(incident.status, newStatus)) {
      alert('Невозможно изменить статус в обратную сторону или изменить завершенный статус');
      return;
    }
    
    try {
      await incidentsAPI.updateStatus(id, newStatus);
      
      const updatedIncidents = incidents.map(inc => 
        inc.id === id ? { ...inc, status: newStatus } : inc
      );
      setIncidents(updatedIncidents);
      
      setStats({
        total: updatedIncidents.length,
        active: updatedIncidents.filter(i => i.status === 'active').length,
        inProgress: updatedIncidents.filter(i => i.status === 'in_progress').length,
        resolved: updatedIncidents.filter(i => i.status === 'resolved').length,
        rejected: updatedIncidents.filter(i => i.status === 'rejected').length,
      });
      
      if (selectedIncident?.id === id) {
        setSelectedIncident(prev => ({ ...prev, status: newStatus }));
      }
      
    } catch (err) {
      alert('Ошибка при обновлении статуса');
      console.error(err);
    }
  };

  const getRubricName = (rubricId) => {
    const rubric = rubrics.find(r => r.id === rubricId);
    return rubric ? rubric.name : `ID: ${rubricId}`;
  };

  const filteredIncidents = filter === 'all' 
    ? incidents 
    : incidents.filter(i => i.status === filter);

  const getIncidentPhotos = (incident) => {
    const possibleFields = ['photos', 'photo_urls', 'images', 'attachments', 'files', 'media', 'pictures'];
    for (const field of possibleFields) {
      if (incident[field]) {
        return incident[field];
      }
    }
    return null;
  };

  const handleSelectIncident = (incident) => {
    const photos = getIncidentPhotos(incident);
    if (photos && !incident.photos) {
      incident.photos = photos;
    }
    setSelectedIncident(incident);
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Административная панель</h1>
        <Button onClick={loadData} variant="outline">
          Обновить данные
        </Button>
      </div>

      <div className="admin-stats">
        <div className="stat-card total">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Всего заявок</div>
        </div>
        <div className="stat-card active">
          <div className="stat-value">{stats.active}</div>
          <div className="stat-label">Активные</div>
        </div>
        <div className="stat-card progress">
          <div className="stat-value">{stats.inProgress}</div>
          <div className="stat-label">В работе</div>
        </div>
        <div className="stat-card resolved">
          <div className="stat-value">{stats.resolved}</div>
          <div className="stat-label">Решённые</div>
        </div>
        <div className="stat-card rejected">
          <div className="stat-value">{stats.rejected}</div>
          <div className="stat-label">Отклонённые</div>
        </div>
      </div>

      <div className="admin-filters">
        <div className="filter-buttons">
          <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
            Все ({stats.total})
          </button>
          <button className={`filter-btn ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>
            Активные ({stats.active})
          </button>
          <button className={`filter-btn ${filter === 'in_progress' ? 'active' : ''}`} onClick={() => setFilter('in_progress')}>
            В работе ({stats.inProgress})
          </button>
          <button className={`filter-btn ${filter === 'resolved' ? 'active' : ''}`} onClick={() => setFilter('resolved')}>
            Решённые ({stats.resolved})
          </button>
          <button className={`filter-btn ${filter === 'rejected' ? 'active' : ''}`} onClick={() => setFilter('rejected')}>
            Отклонённые ({stats.rejected})
          </button>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <div className="admin-loading">Загрузка...</div>
      ) : (
        <div className="admin-content">
          <div className="incidents-list admin">
            {filteredIncidents.map(incident => {
              const incidentPhotos = getIncidentPhotos(incident);
              return (
                <div key={incident.id} className={`incident-item ${selectedIncident?.id === incident.id ? 'selected' : ''}`} onClick={() => handleSelectIncident(incident)}>
                  <div className="incident-header">
                    <div className="incident-title">
                      <strong>#{incident.id}</strong> {incident.title}
                    </div>
                    <StatusBadge status={incident.status} />
                  </div>
                  <div className="incident-info">
                    <div>Пользователь: {incident.user_id}</div>
                    <div>Категория: {getRubricName(incident.rubric_id)}</div>
                    <div>Создана: {new Date(incident.created_at).toLocaleDateString()}</div>
                  </div>
                  {incident.address_text && <div className="incident-address">{incident.address_text}</div>}
                  {incidentPhotos && <div className="incident-photos-preview"><span className="photos-count">📷 {Array.isArray(incidentPhotos) ? incidentPhotos.length : 1} фото</span></div>}
                </div>
              );
            })}
            {filteredIncidents.length === 0 && <div className="no-incidents">Нет заявок с выбранным статусом</div>}
          </div>

          {selectedIncident && (
            <div className="incident-details">
              <h2>Детали заявки #{selectedIncident.id}</h2>
              <div className="details-content">
                <div className="detail-row"><label>Статус:</label><StatusBadge status={selectedIncident.status} /></div>
                <div className="detail-row"><label>Пользователь ID:</label><span>{selectedIncident.user_id}</span></div>
                <div className="detail-row"><label>Категория:</label><span>{getRubricName(selectedIncident.rubric_id)}</span></div>
                <div className="detail-row"><label>Заголовок:</label><span>{selectedIncident.title}</span></div>
                <div className="detail-row"><label>Описание:</label><p className="description-text">{selectedIncident.description}</p></div>
                {selectedIncident.address_text && <div className="detail-row"><label>Адрес:</label><span>{selectedIncident.address_text}</span></div>}
                <div className="detail-row"><label>Координаты:</label><span>{selectedIncident.lat?.toFixed(6)}, {selectedIncident.lng?.toFixed(6)}</span></div>
                <div className="detail-row"><label>Дата создания:</label><span>{new Date(selectedIncident.created_at).toLocaleString()}</span></div>
                
                <div className="detail-row photos-section">
                  <label>Фотографии</label>
                  <PhotoGallery photos={getIncidentPhotos(selectedIncident)} />
                </div>

                <div className="detail-row">
                  <label>Изменить статус:</label>
                  <div className="status-actions">
                    {getAvailableStatuses(selectedIncident.status).map(status => (
                      <button key={status.key} className={`status-btn ${status.className}`} onClick={() => handleStatusChange(selectedIncident.id, status.key)} disabled={selectedIncident.status === status.key}>
                        {status.label}
                      </button>
                    ))}
                  </div>
                  {(selectedIncident.status === 'resolved' || selectedIncident.status === 'rejected') && (
                    <div className="status-info">⚠️ Статус "{selectedIncident.status === 'resolved' ? 'Решена' : 'Отклонена'}" является финальным и не может быть изменен</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
