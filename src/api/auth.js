import api from './client';

export const authAPI = {
  login: async (login, password) => {
    // Исправлено: добавлен /auth/ перед login
    const response = await api.post('/auth/login', { login, password });
    return response.data;
  },

  register: async (userData) => {
    // Исправлено: добавлен /auth/ перед register
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  getProfile: async () => {
    // Путь /profile правильный, так как baseURL уже содержит /api/v1
    const response = await api.get('/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    // Путь /profile правильный
    const response = await api.put('/profile', data);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  },
};
