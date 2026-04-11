import {
  apiClient,
  clearStoredTokens,
  getStoredTokens,
  setStoredTokens,
} from '@/shared/api/apiClient';
import { clearDb } from '@/shared/db/db';
import { getDeviceTrust } from '@/shared/db/deviceTrust';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import { create } from 'zustand';
import type { ITokenPairResponse } from '@daylist/common';

export type AuthStatus = 'loggedIn' | 'loggedOut';

interface AuthState {
  authStatus: AuthStatus;
  setTokens: (tokens: ITokenPairResponse) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  authStatus: getStoredTokens().accessToken ? 'loggedIn' : 'loggedOut',

  setTokens: (tokens) => {
    setStoredTokens(tokens.accessToken, tokens.refreshToken);
    set({ authStatus: 'loggedIn' });
  },

  logout: async () => {
    const { refreshToken } = getStoredTokens();

    set({ authStatus: 'loggedOut' });
    clearStoredTokens();

    if (getDeviceTrust() === 'shared') {
      await clearDb();
    }

    if (refreshToken) {
      await apiClient.post(ApiRoute.Logout(), { refreshToken }).catch(() => {});
    }
  },
}));

export const initAuthListeners = () => {
  const handler = () => {
    void useAuthStore.getState().logout();
  };
  window.addEventListener('session-expired', handler);
  return () => {
    window.removeEventListener('session-expired', handler);
  };
};
