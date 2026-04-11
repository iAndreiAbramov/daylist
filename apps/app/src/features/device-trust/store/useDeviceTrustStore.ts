import {
  type DeviceTrust,
  getDeviceTrust,
  setDeviceTrust as persistDeviceTrust,
} from '@/shared/db/deviceTrust';
import { create } from 'zustand';

interface DeviceTrustState {
  trust: DeviceTrust;
  setTrust: (trust: 'personal' | 'shared') => void;
}

export const useDeviceTrustStore = create<DeviceTrustState>((set) => ({
  trust: getDeviceTrust(),
  setTrust: (trust) => {
    persistDeviceTrust(trust);
    set({ trust });
  },
}));
