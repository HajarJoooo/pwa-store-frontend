import axios from 'axios';

// نستخدم /api/v1 دائماً (عبر Vite Proxy محلياً و Vercel Rewrites في الإنتاج) لتفادي حظر الـ CORS
export const API_BASE_URL = '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// إرفاق الـ Bearer Token تلقائياً إذا كان مسجلاً
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('pwa_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// التعامل مع انتهاء الصلاحية 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pwa_token');
      localStorage.removeItem('pwa_user');
    }
    return Promise.reject(error);
  }
);
