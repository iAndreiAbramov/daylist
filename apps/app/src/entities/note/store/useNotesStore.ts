import type { ILocalNote } from '@/shared/db/localTypes';
import { create } from 'zustand';
import { NotesApiService } from '../services/NotesApiService';
import type {
  CreateNoteInput,
  UpdateNoteInput,
} from '../services/NotesLocalService';
import { NotesLocalService } from '../services/NotesLocalService';

interface NotesState {
  notes: ILocalNote[];
  isLoaded: boolean;
  load: () => Promise<void>;
  reset: () => void;
  setNotes: (notes: ILocalNote[]) => void;
  create: (data: CreateNoteInput) => Promise<ILocalNote>;
  update: (id: string, data: UpdateNoteInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useNotesStore = create<NotesState>((set) => ({
  notes: [],
  isLoaded: false,

  load: async () => {
    const notes = await NotesLocalService.getAll();
    set({
      notes: notes.filter((n) => n.syncStatus !== 'deleted'),
      isLoaded: true,
    });
  },

  reset: () => set({ notes: [], isLoaded: false }),

  setNotes: (notes) => set({ notes }),

  create: async (data) => {
    const note = await NotesApiService.create(data);
    set((state) => ({ notes: [...state.notes, note] }));
    return note;
  },

  update: async (id, data) => {
    const updated = await NotesApiService.update(id, data);
    set((state) => ({
      notes: state.notes.map((n) => (n.id === id ? updated : n)),
    }));
  },

  remove: async (id) => {
    await NotesApiService.delete(id);
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }));
  },
}));
