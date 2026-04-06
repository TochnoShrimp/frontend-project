// src/api/rubrics.js
import api from './client';

export const rubricsAPI = {
  getAll: async () => {
    const response = await api.get('/rubrics');
    return response.data;
  },
};