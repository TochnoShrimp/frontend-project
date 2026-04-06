// src/utils/constants.js
export const API_CONFIG = {
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1',
  mapApiKey: process.env.REACT_APP_MAP_API_KEY,
  nominatimUrl: process.env.REACT_APP_NOMINATIM_URL || 'https://nominatim.openstreetmap.org',
};

export const STORAGE_KEYS = {
  token: 'access_token',
  user: 'user',
};

export const INCIDENT_STATUSES = {
  active: 'Активна',
  in_progress: 'В работе',
  resolved: 'Решена',
  rejected: 'Отклонена',
};

export const STATUS_COLORS = {
  active: '#b91c1c',
  in_progress: '#d97706',
  resolved: '#059669',
  rejected: '#6b7280',
};

export const STATUS_TRANSITIONS = {
  active: ['in_progress', 'resolved', 'rejected'],
  in_progress: ['resolved', 'rejected'],
  resolved: [],
  rejected: [],
};

export const DEFAULT_CITY = 'Самара';
export const DEFAULT_MAP_CENTER = [53.1959, 50.1008];
export const DEFAULT_MAP_ZOOM = 12;
