import { useState } from 'react';
import { authApi } from '../api/authApi';
import { authStore } from '../store/authStore';

/**
 * useAuth - Hook xử lý authentication logic
 */
export function useAuth() {
  const user = authStore((state) => state.user);
  const isLoggedIn = authStore((state) => state.isLoggedIn);
  const token = authStore((state) => state.token);

  const getUserRole = () => {
    const role = user?.role || user?.u_role;
    if (typeof role !== 'string') return null;
    return role.toLowerCase().replace(/^role_/, '');
  };

  const isAdmin = () => getUserRole() === 'admin';
  const isStaff = () => getUserRole() === 'staff';

  return {
    user,
    isLoggedIn,
    token,
    getUserRole,
    isAdmin,
    isStaff,
  };
}

/**
 * useLogin - Hook xử lý login
 */
export function useLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      await authApi.login(email, password);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { login, loading, error };
}

/**
 * useRegister - Hook xử lý register
 */
export function useRegister() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const result = await authApi.register(userData);

      // Auto login after register
      if (result.token) {
        authStore.getState().login(
          result.token,
          result.refreshToken,
          result.user
        );
      }

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { register, loading, error };
}

/**
 * useLogout - Hook xử lý logout
 */
export function useLogout() {
  const logout = () => {
    authApi.logout();
  };

  return { logout };
}

/**
 * useUpdateProfile - Hook cập nhật profile
 */
export function useUpdateProfile() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      await authApi.updateProfile(profileData);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { updateProfile, loading, error };
}
