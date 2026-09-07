import apiClient from '../../../config/axios';
import { authStore } from '../store/authStore';
import { notificationService } from '../../../services/notificationService';

/**
 * Auth API Service
 * Xử lý tất cả auth-related API calls
 */
class AuthApiService {
  /**
   * Đăng ký user mới
   */
  async register(userData) {
    try {
      const response = await apiClient.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 409) {
        notificationService.error('Email đã tồn tại');
      } else {
        notificationService.error('Đăng ký thất bại');
      }
      throw error;
    }
  }

  /**
   * Đăng nhập
   */
  async login(email, password) {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
      });

      const { token, refreshToken, user } = response.data;

      // Save to store
      authStore.getState().login(token, refreshToken, user);

      notificationService.success('Đăng nhập thành công!');
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        notificationService.error('Email hoặc mật khẩu không chính xác');
      } else {
        notificationService.error('Đăng nhập thất bại');
      }
      throw error;
    }
  }

  /**
   * Đăng xuất
   */
  logout() {
    authStore.getState().logout();
    notificationService.success('Đã đăng xuất');
  }

  /**
   * Refresh token
   */
  async refreshToken(refreshToken) {
    try {
      const response = await apiClient.post('/auth/refresh', {
        refreshToken,
      });

      const { token: newToken, refreshToken: newRefreshToken } = response.data;
      authStore.getState().setTokens(newToken, newRefreshToken);

      return response.data;
    } catch (error) {
      authStore.getState().logout();
      throw error;
    }
  }

  /**
   * Lấy thông tin user hiện tại
   */
  async getCurrentUser() {
    try {
      const response = await apiClient.get('/users/me/profile');
      authStore.getState().setUser(response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching current user:', error);
      throw error;
    }
  }

  /**
   * Quên mật khẩu
   */
  async forgotPassword(email) {
    try {
      const response = await apiClient.post('/auth/forgot-password', {
        email,
      });
      notificationService.success('Link reset đã được gửi đến email của bạn');
      return response.data;
    } catch (error) {
      notificationService.error('Gửi email thất bại');
      throw error;
    }
  }

  /**
   * Reset mật khẩu
   */
  async resetPassword(token, newPassword) {
    try {
      const response = await apiClient.post('/auth/reset-password', {
        token,
        newPassword,
      });
      notificationService.success('Mật khẩu đã được reset thành công');
      return response.data;
    } catch (error) {
      notificationService.error('Reset mật khẩu thất bại');
      throw error;
    }
  }

  /**
   * Cập nhật profile
   */
  async updateProfile(profileData) {
    try {
      const response = await apiClient.put('/users/me/profile', profileData);
      authStore.getState().setUser(response.data);
      notificationService.success('Cập nhật profile thành công');
      return response.data;
    } catch (error) {
      notificationService.error('Cập nhật profile thất bại');
      throw error;
    }
  }

  /**
   * Đổi mật khẩu
   */
  async changePassword(oldPassword, newPassword) {
    try {
      const response = await apiClient.post('/auth/change-password', {
        oldPassword,
        newPassword,
      });
      notificationService.success('Đổi mật khẩu thành công');
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        notificationService.error('Mật khẩu cũ không chính xác');
      } else {
        notificationService.error('Đổi mật khẩu thất bại');
      }
      throw error;
    }
  }
}

export const authApi = new AuthApiService();
