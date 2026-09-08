import axios from 'axios';
import { authStore } from '../features/auth/store/authStore';
import { notificationService } from '../services/notificationService';
import { parseError } from '../shared/utils/errorHandler.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Thêm JWT token vào header
apiClient.interceptors.request.use(
  (config) => {
    const token = authStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors & refresh token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Nếu error 401 và chưa retry, thử refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = authStore.getState().refreshToken;
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          { refreshToken }
        );

        const { token: newToken, refreshToken: newRefreshToken } = response.data;

        // Update store
        authStore.getState().setTokens(newToken, newRefreshToken);

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh token failed, logout user
        authStore.getState().logout();
        notificationService.error('Phiên làm việc hết hạn. Vui lòng đăng nhập lại.');
        window.location.href = '/auth/login';
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors with standardized parsing
    const normalized = parseError(error);

    if (normalized.status === 403) {
      notificationService.error('Bạn không có quyền truy cập.');
    } else if (normalized.status === 404) {
      notificationService.error('Tài nguyên không tồn tại.');
    } else if (normalized.status === 500) {
      notificationService.error('Lỗi máy chủ. Vui lòng thử lại.');
    }

    return Promise.reject(normalized);
  }
);

export default apiClient;
