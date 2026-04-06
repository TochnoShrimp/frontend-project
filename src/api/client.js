// src/api/client.js
import axios from 'axios';
console.log('=== НАЧАЛО ОТЛАДКИ API ===');
console.log('process.env:', process.env);
console.log('REACT_APP_API_URL:', process.env.REACT_APP_API_URL);
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1';
console.log('API_BASE_URL:', API_BASE_URL);
console.log('=== КОНЕЦ ОТЛАДКИ API ===');

class ApiClient {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Интерсептор для добавления токена
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error)
    );

    // ✅ ИСПРАВЛЕННЫЙ интерсептор для обработки ошибок
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('[API Error]', error.response || error.message);
        
        if (error.response?.status === 401) {
          // ✅ Проверяем, это запрос на логин или нет
          const isLoginRequest = error.config?.url === '/auth/login';
          
          // ✅ Только для защищенных маршрутов делаем редирект
          // ✅ При ошибке логина НЕ делаем редирект
          if (!isLoginRequest) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  get(url, config = {}) {
    return this.client.get(url, config);
  }

  post(url, data = {}, config = {}) {
    return this.client.post(url, data, config);
  }

  put(url, data = {}, config = {}) {
    return this.client.put(url, data, config);
  }

  delete(url, config = {}) {
    return this.client.delete(url, config);
  }
}

export default new ApiClient();
