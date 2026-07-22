import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      // Action to set the user (called after successful login)
      setUser: (userData) => set({ user: userData, isAuthenticated: true }),

      // Action to log out
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage', // name of the item in local storage
    }
  )
);
