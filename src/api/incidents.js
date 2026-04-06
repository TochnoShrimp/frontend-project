import api from './client';

export const incidentsAPI = {
  // Для обычного пользователя - свои инциденты
  getMyIncidents: async () => {
    // Исправлено: /incidents/my вместо /incidents
    const response = await api.get('/incidents/my');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/incidents', data);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.put(`/incidents/${id}/status`, { status });
    return response.data;
  },

  // Для админа - все инциденты
  getAllAdmin: async () => {
    // Исправлено: /admin/incidents (путь из логов бэкенда)
    const response = await api.get('/admin/incidents');
    return response.data;
  },
  
   getAllPublic: async () => {
    const response = await api.get('/incidents/public');
    return response.data;
  },

  // Для админа - обновление статуса (админский путь)
  updateStatusAdmin: async (id, status) => {
    const response = await api.put(`/admin/incidents/${id}/status`, { status });
    return response.data;
  }
};

// Удалены дублирующиеся методы getAll
