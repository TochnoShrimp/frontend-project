// src/hooks/useRubrics.js
import { useState, useEffect } from 'react';
import { rubricsAPI } from '../api/rubrics';

export const useRubrics = () => {
  const [rubrics, setRubrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRubrics();
  }, []);

  const loadRubrics = async () => {
    try {
      setLoading(true);
      const data = await rubricsAPI.getAll();
      setRubrics(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка загрузки рубрик');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return { rubrics, loading, error, refresh: loadRubrics };
};