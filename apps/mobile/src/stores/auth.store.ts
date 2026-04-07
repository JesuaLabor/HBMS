import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { tokenStorage } from '../lib/tokenStorage';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'OWNER' | 'STAFF' | 'TENANT';
  profilePhoto?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setAuth: (user: AuthUser, accessToken: string, refreshToken: string) => Promise<void>;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  setUser: (user: AuthUser) => void;
  logout: () => Promise<void>;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      setAuth: async (user, accessToken, refreshToken) => {
        set({ user, accessToken, refreshToken });
      },

      setTokens: async (accessToken, refreshToken) => {
        set({ accessToken, refreshToken });
      },

      setUser: (user) => set({ user }),

      logout: async () => {
        set({ user: null, accessToken: null, refreshToken: null });
      },

      isAuthenticated: () => !!get().accessToken && !!get().user,
    }),
    {
      name: 'hbms-mobile-auth',
      storage: createJSONStorage(() => tokenStorage), // Persisted in SecureStore
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
);
