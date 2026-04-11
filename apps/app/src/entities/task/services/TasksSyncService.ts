import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound, toLocalDate } from '@/shared/api/syncUtils';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import type { ITask } from '@daylist/common';
import { useTasksStore } from '../store/useTasksStore';
import { TasksLocalService } from './TasksLocalService';

export const TasksSyncService = {
  async sync(): Promise<void> {
    const deleted = await TasksLocalService.getDeleted();
    for (const task of deleted) {
      try {
        await apiClient.delete(ApiRoute.Task(task.id));
      } catch (e) {
        if (!isNotFound(e)) throw e;
      }
      await TasksLocalService.hardDelete(task.id);
    }

    const pending = await TasksLocalService.getPending();
    for (const task of pending) {
      const basePayload = {
        categoryId: task.categoryId,
        parentId: task.parentId,
        title: task.title,
        completed: task.completed,
        position: task.position,
      };
      try {
        await apiClient.patch(ApiRoute.Task(task.id), basePayload);
      } catch (e) {
        if (isNotFound(e)) {
          try {
            await apiClient.post(ApiRoute.Tasks(), {
              id: task.id,
              ...basePayload,
            });
          } catch (postError) {
            if (!isConflict(postError)) throw postError;
          }
        } else {
          throw e;
        }
      }
      await TasksLocalService.markSynced(task.id);
    }

    const response = await apiClient.get<ITask[]>(ApiRoute.Tasks());
    for (const st of response.data) {
      await TasksLocalService.upsertFromServer({
        ...st,
        createdAt: toLocalDate(st.createdAt),
        updatedAt: toLocalDate(st.updatedAt),
        syncStatus: 'synced',
      });
    }

    await useTasksStore.getState().load();
  },
};
