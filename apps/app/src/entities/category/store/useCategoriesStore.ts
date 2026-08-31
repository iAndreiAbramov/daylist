import {
  CategoriesApiService,
  CategoryLocalService,
} from '@/entities/category';
import type { ILocalCategory } from '@/shared/db/localTypes';
import { create } from 'zustand';
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../services/CategoryLocalService';

interface CategoriesState {
  categories: ILocalCategory[];
  isLoaded: boolean;
  load: () => Promise<void>;
  reset: () => void;
  setCategories: (categories: ILocalCategory[]) => void;
  create: (data: CreateCategoryInput) => Promise<ILocalCategory>;
  update: (id: string, data: UpdateCategoryInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useCategoriesStore = create<CategoriesState>((set) => ({
  categories: [],
  isLoaded: false,

  load: async () => {
    const categories = await CategoryLocalService.getAll();
    set({
      categories: categories.filter((c) => c.syncStatus !== 'deleted'),
      isLoaded: true,
    });
  },

  reset: () => set({ categories: [], isLoaded: false }),

  setCategories: (categories) => set({ categories }),

  create: async (data) => {
    const category = await CategoriesApiService.create(data);
    set((state) => ({ categories: [...state.categories, category] }));
    return category;
  },

  update: async (id, data) => {
    const updated = await CategoriesApiService.update(id, data);
    set((state) => ({
      categories: state.categories.map((c) => (c.id === id ? updated : c)),
    }));
  },

  remove: async (id) => {
    await CategoriesApiService.delete(id);
    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id),
    }));
  },
}));
