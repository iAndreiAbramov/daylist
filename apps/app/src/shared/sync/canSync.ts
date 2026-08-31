import { getStoredTokens } from '@/shared/api/apiClient';

export const canSync = (): boolean =>
  navigator.onLine && !!getStoredTokens().accessToken;
