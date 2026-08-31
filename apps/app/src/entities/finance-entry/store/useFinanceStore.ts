import type { ILocalFinanceEntry } from '@/shared/db/localTypes';
import { create } from 'zustand';
import { FinanceApiService } from '../services/FinanceApiService';
import type {
  CreateFinanceInput,
  UpdateFinanceInput,
} from '../services/FinanceLocalService';
import { FinanceLocalService } from '../services/FinanceLocalService';

interface FinanceState {
  entries: ILocalFinanceEntry[];
  isLoaded: boolean;
  load: () => Promise<void>;
  reset: () => void;
  setEntries: (entries: ILocalFinanceEntry[]) => void;
  create: (data: CreateFinanceInput) => Promise<ILocalFinanceEntry>;
  update: (id: string, data: UpdateFinanceInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useFinanceStore = create<FinanceState>((set) => ({
  entries: [],
  isLoaded: false,

  load: async () => {
    const entries = await FinanceLocalService.getAll();
    set({
      entries: entries.filter((e) => e.syncStatus !== 'deleted'),
      isLoaded: true,
    });
  },

  reset: () => set({ entries: [], isLoaded: false }),

  setEntries: (entries) => set({ entries }),

  create: async (data) => {
    const entry = await FinanceApiService.create(data);
    set((state) => ({ entries: [...state.entries, entry] }));
    return entry;
  },

  update: async (id, data) => {
    const updated = await FinanceApiService.update(id, data);
    set((state) => ({
      entries: state.entries.map((e) => (e.id === id ? updated : e)),
    }));
  },

  remove: async (id) => {
    await FinanceApiService.delete(id);
    set((state) => ({ entries: state.entries.filter((e) => e.id !== id) }));
  },
}));
