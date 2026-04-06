// src/hooks/useIncidents.js
import { useState, useEffect } from 'react';
import { incidentsAPI } from '../api/incidents';

export const useIncidents = (userId = null) => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      const data = await incidentsAPI.getMyIncidents();
      setIncidents(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка загрузки заявок');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createIncident = async (incidentData) => {
    try {
      const newIncident = await incidentsAPI.create(incidentData);
      setIncidents(prev => [newIncident, ...prev]);
      return newIncident;
    } catch (err) {
      throw err;
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await incidentsAPI.updateStatus(id, status);
      setIncidents(prev =>
        prev.map(inc => inc.id === id ? { ...inc, status } : inc)
      );
    } catch (err) {
      throw err;
    }
  };

  const getIncidentById = async (id) => {
    try {
      return await incidentsAPI.getById(id);
    } catch (err) {
      throw err;
    }
  };

  const statistics = {
    total: incidents.length,
    active: incidents.filter(i => i.status === 'active').length,
    inProgress: incidents.filter(i => i.status === 'in_progress').length,
    resolved: incidents.filter(i => i.status === 'resolved').length,
    rejected: incidents.filter(i => i.status === 'rejected').length,
  };

  return {
    incidents,
    loading,
    error,
    statistics,
    createIncident,
    updateStatus,
    getIncidentById,
    refresh: loadIncidents,
  };
};