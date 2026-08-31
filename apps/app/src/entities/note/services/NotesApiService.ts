import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound } from '@/shared/api/syncUtils';
import type { ILocalNote } from '@/shared/db/localTypes';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import { canSync } from '@/shared/sync/canSync';
import { useSyncStore } from '@/shared/sync/useSyncStore';
import { toast } from 'sonner';
import type { CreateNoteInput, UpdateNoteInput } from './NotesLocalService';
import { NotesLocalService } from './NotesLocalService';

const toPayload = (note: ILocalNote) => ({
  categoryId: note.categoryId,
  title: note.title,
  content: note.content,
  taskId: note.taskId,
  financeEntryId: note.financeEntryId,
});

const reportError = (): void => {
  toast.error('Не удалось синхронизировать заметку');
  useSyncStore.getState().setError(true);
};

const pushCreate = async (note: ILocalNote): Promise<void> => {
  try {
    await apiClient.post(ApiRoute.Notes(), {
      id: note.id,
      ...toPayload(note),
    });
    await NotesLocalService.markSynced(note.id);
  } catch (e) {
    if (isConflict(e) || isNotFound(e)) return;
    reportError();
  }
};

const pushUpdate = async (note: ILocalNote): Promise<void> => {
  try {
    await apiClient.patch(ApiRoute.Note(note.id), toPayload(note));
    await NotesLocalService.markSynced(note.id);
  } catch (e) {
    if (isNotFound(e)) return;
    reportError();
  }
};

const pushDelete = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(ApiRoute.Note(id));
    await NotesLocalService.hardDelete(id);
  } catch (e) {
    if (isNotFound(e)) {
      await NotesLocalService.hardDelete(id);
      return;
    }
    reportError();
  }
};

export const NotesApiService = {
  async create(data: CreateNoteInput): Promise<ILocalNote> {
    const note = await NotesLocalService.create(data);
    if (canSync()) void pushCreate(note);
    return note;
  },

  async update(id: string, data: UpdateNoteInput): Promise<ILocalNote> {
    const note = await NotesLocalService.update(id, data);
    if (canSync()) void pushUpdate(note);
    return note;
  },

  async delete(id: string): Promise<void> {
    await NotesLocalService.delete(id);
    if (canSync()) void pushDelete(id);
  },
};
