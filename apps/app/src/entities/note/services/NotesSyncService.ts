import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound, toLocalDate } from '@/shared/api/syncUtils';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import type { INote } from '@daylist/common';
import { useNotesStore } from '../store/useNotesStore';
import { NotesLocalService } from './NotesLocalService';

export const NotesSyncService = {
  async sync(): Promise<void> {
    const deleted = await NotesLocalService.getDeleted();
    for (const note of deleted) {
      try {
        await apiClient.delete(ApiRoute.Note(note.id));
      } catch (e) {
        if (!isNotFound(e)) throw e;
      }
      await NotesLocalService.hardDelete(note.id);
    }

    const pending = await NotesLocalService.getPending();
    for (const note of pending) {
      const basePayload = {
        categoryId: note.categoryId,
        title: note.title,
        content: note.content,
        taskId: note.taskId,
        financeEntryId: note.financeEntryId,
      };
      try {
        await apiClient.patch(ApiRoute.Note(note.id), basePayload);
      } catch (e) {
        if (isNotFound(e)) {
          try {
            await apiClient.post(ApiRoute.Notes(), {
              id: note.id,
              ...basePayload,
            });
          } catch (postError) {
            if (!isConflict(postError)) throw postError;
          }
        } else {
          throw e;
        }
      }
      await NotesLocalService.markSynced(note.id);
    }

    const response = await apiClient.get<INote[]>(ApiRoute.Notes());
    for (const sn of response.data) {
      await NotesLocalService.upsertFromServer({
        ...sn,
        createdAt: toLocalDate(sn.createdAt),
        updatedAt: toLocalDate(sn.updatedAt),
        syncStatus: 'synced',
      });
    }

    await useNotesStore.getState().load();
  },
};
