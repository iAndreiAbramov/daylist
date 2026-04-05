import { ApiRoute } from '@/shared/routing/ApiRoute';
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ITokenPairResponse } from '@daylist/common';

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

const TOKEN_KEYS = {
  access: 'accessToken',
  refresh: 'refreshToken',
} as const;

export const getStoredTokens = () => ({
  accessToken: localStorage.getItem(TOKEN_KEYS.access),
  refreshToken: localStorage.getItem(TOKEN_KEYS.refresh),
});

export const setStoredTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem(TOKEN_KEYS.access, accessToken);
  localStorage.setItem(TOKEN_KEYS.refresh, refreshToken);
};

export const clearStoredTokens = () => {
  localStorage.removeItem(TOKEN_KEYS.access);
  localStorage.removeItem(TOKEN_KEYS.refresh);
};

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '';

export const apiClient = axios.create({ baseURL });

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const { accessToken } = getStoredTokens();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = async (): Promise<string> => {
  const { refreshToken } = getStoredTokens();
  if (!refreshToken) {
    throw new Error('No refresh token');
  }

  // Голый axios вместо apiClient, чтобы не попасть в рекурсию interceptors при 401
  const { data } = await axios.post<ITokenPairResponse>(
    `${baseURL}${ApiRoute.Refresh()}`,
    { refreshToken },
  );

  setStoredTokens(data.accessToken, data.refreshToken);
  return data.accessToken;
};

apiClient.interceptors.response.use(undefined, async (error: AxiosError) => {
  const originalRequest = error.config;

  if (
    !originalRequest ||
    error.response?.status !== 401 ||
    originalRequest._retry ||
    originalRequest.url === ApiRoute.Refresh() ||
    originalRequest.url === ApiRoute.Login() ||
    originalRequest.url === ApiRoute.Register()
  ) {
    return Promise.reject(error);
  }

  originalRequest._retry = true;

  try {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    const newAccessToken = await refreshPromise;
    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

    return apiClient(originalRequest);
  } catch {
    clearStoredTokens();
    window.dispatchEvent(new Event('session-expired'));
    return Promise.reject(error);
  }
});
