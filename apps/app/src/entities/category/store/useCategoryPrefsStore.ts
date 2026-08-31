import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CategoryPrefsState {
  hiddenIds: string[];
  collapsedIds: string[];
  isHidden: (id: string) => boolean;
  isCollapsed: (id: string) => boolean;
  toggleHidden: (id: string) => void;
  setHidden: (id: string, hidden: boolean) => void;
  toggleCollapsed: (id: string) => void;
  setCollapsed: (id: string, collapsed: boolean) => void;
}

export const useCategoryPrefsStore = create<CategoryPrefsState>()(
  persist(
    (set, get) => ({
      hiddenIds: [],
      collapsedIds: [],

      isHidden: (id) => get().hiddenIds.includes(id),
      isCollapsed: (id) => get().collapsedIds.includes(id),

      toggleHidden: (id) =>
        set((state) => ({
          hiddenIds: state.hiddenIds.includes(id)
            ? state.hiddenIds.filter((h) => h !== id)
            : [...state.hiddenIds, id],
        })),

      setHidden: (id, hidden) =>
        set((state) => ({
          hiddenIds: hidden
            ? state.hiddenIds.includes(id)
              ? state.hiddenIds
              : [...state.hiddenIds, id]
            : state.hiddenIds.filter((h) => h !== id),
        })),

      toggleCollapsed: (id) =>
        set((state) => ({
          collapsedIds: state.collapsedIds.includes(id)
            ? state.collapsedIds.filter((c) => c !== id)
            : [...state.collapsedIds, id],
        })),

      setCollapsed: (id, collapsed) =>
        set((state) => ({
          collapsedIds: collapsed
            ? state.collapsedIds.includes(id)
              ? state.collapsedIds
              : [...state.collapsedIds, id]
            : state.collapsedIds.filter((c) => c !== id),
        })),
    }),
    {
      name: 'daylist.category-prefs',
      // Persist only the id arrays; selectors are derived from them.
      partialize: (state) => ({
        hiddenIds: state.hiddenIds,
        collapsedIds: state.collapsedIds,
      }),
    },
  ),
);
