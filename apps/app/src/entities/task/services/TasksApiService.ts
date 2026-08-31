import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound } from '@/shared/api/syncUtils';
import type { ILocalTask } from '@/shared/db/localTypes';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import { canSync } from '@/shared/sync/canSync';
import { useSyncStore } from '@/shared/sync/useSyncStore';
import { toast } from 'sonner';
import type { CreateTaskInput, UpdateTaskInput } from './TasksLocalService';
import { TasksLocalService } from './TasksLocalService';

const toPayload = (task: ILocalTask) => ({
  categoryId: task.categoryId,
  parentId: task.parentId,
  title: task.title,
  completed: task.completed,
  position: task.position,
});

const reportError = (): void => {
  toast.error('Не удалось синхронизировать задачу');
  useSyncStore.getState().setError(true);
};

const pushCreate = async (task: ILocalTask): Promise<void> => {
  try {
    await apiClient.post(ApiRoute.Tasks(), {
      id: task.id,
      ...toPayload(task),
    });
    await TasksLocalService.markSynced(task.id);
  } catch (e) {
    if (isConflict(e) || isNotFound(e)) return;
    reportError();
  }
};

const pushUpdate = async (task: ILocalTask): Promise<void> => {
  try {
    await apiClient.patch(ApiRoute.Task(task.id), toPayload(task));
    await TasksLocalService.markSynced(task.id);
  } catch (e) {
    if (isNotFound(e)) return;
    reportError();
  }
};

const pushDelete = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(ApiRoute.Task(id));
    await TasksLocalService.hardDelete(id);
  } catch (e) {
    if (isNotFound(e)) {
      await TasksLocalService.hardDelete(id);
      return;
    }
    reportError();
  }
};

export const TasksApiService = {
  async create(data: CreateTaskInput): Promise<ILocalTask> {
    const task = await TasksLocalService.create(data);
    if (canSync()) void pushCreate(task);
    return task;
  },

  async update(id: string, data: UpdateTaskInput): Promise<ILocalTask> {
    const task = await TasksLocalService.update(id, data);
    if (canSync()) void pushUpdate(task);
    return task;
  },

  async delete(id: string): Promise<void> {
    await TasksLocalService.delete(id);
    if (canSync()) void pushDelete(id);
  },
};
