import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Auth Store - Quản lý xác thực và user
 * Features:
 * - Persist token/refreshToken vào localStorage
 * - Auto set tokens
 * - Logout
 */
export const authStore = create(
  persist(
    (set, get) => ({
      // State
      token: null,
      refreshToken: null,
      user: null,
      isLoggedIn: false,

      // Actions
      setTokens: (token, refreshToken) => {
        set({
          token,
          refreshToken,
          isLoggedIn: !!token,
        });
      },

      setUser: (user) => {
        set({ user });
      },

      login: (token, refreshToken, user) => {
        set({
          token,
          refreshToken,
          user,
          isLoggedIn: true,
        });
      },

      logout: () => {
        set({
          token: null,
          refreshToken: null,
          user: null,
          isLoggedIn: false,
        });
      },

      // Getters
      getUserRole: () => {
        const user = get().user;
        if (!user) return null;

        const role = user?.role || user?.u_role;
        if (typeof role !== 'string') return null;
        return role.toLowerCase().replace(/^role_/, '');
      },

      isAdmin: () => get().getUserRole() === 'admin',
      isStaff: () => get().getUserRole() === 'staff',
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
        isLoggedIn: state.isLoggedIn,
      }),
    }
  )
);
