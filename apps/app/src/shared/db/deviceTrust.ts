export type DeviceTrust = 'personal' | 'shared' | 'unknown';

const DEVICE_TRUST_KEY = 'daylist_device_trust';

export const getDeviceTrust = (): DeviceTrust => {
  const stored = localStorage.getItem(DEVICE_TRUST_KEY);
  if (stored === 'personal' || stored === 'shared') return stored;
  return 'unknown';
};

export const setDeviceTrust = (trust: 'personal' | 'shared'): void => {
  localStorage.setItem(DEVICE_TRUST_KEY, trust);
};
