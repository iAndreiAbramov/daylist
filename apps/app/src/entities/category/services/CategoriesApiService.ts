import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound } from '@/shared/api/syncUtils';
import type { ILocalCategory } from '@/shared/db/localTypes';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import { canSync } from '@/shared/sync/canSync';
import { useSyncStore } from '@/shared/sync/useSyncStore';
import { toast } from 'sonner';
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from './CategoryLocalService';
import { CategoryLocalService } from './CategoryLocalService';

const toPayload = (category: ILocalCategory) => ({
  name: category.name,
  type: category.type,
  position: category.position,
});

const reportError = (): void => {
  toast.error('Не удалось синхронизировать категорию');
  useSyncStore.getState().setError(true);
};

const pushCreate = async (category: ILocalCategory): Promise<void> => {
  try {
    await apiClient.post(ApiRoute.Categories(), {
      id: category.id,
      ...toPayload(category),
    });
    await CategoryLocalService.markSynced(category.id);
  } catch (e) {
    if (isConflict(e) || isNotFound(e)) return;
    reportError();
  }
};

const pushUpdate = async (category: ILocalCategory): Promise<void> => {
  try {
    await apiClient.patch(ApiRoute.Category(category.id), toPayload(category));
    await CategoryLocalService.markSynced(category.id);
  } catch (e) {
    if (isNotFound(e)) return;
    reportError();
  }
};

const pushDelete = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(ApiRoute.Category(id));
    await CategoryLocalService.hardDelete(id);
  } catch (e) {
    if (isNotFound(e)) {
      await CategoryLocalService.hardDelete(id);
      return;
    }
    reportError();
  }
};

export const CategoriesApiService = {
  async create(data: CreateCategoryInput): Promise<ILocalCategory> {
    const category = await CategoryLocalService.create(data);
    if (canSync()) void pushCreate(category);
    return category;
  },

  async update(id: string, data: UpdateCategoryInput): Promise<ILocalCategory> {
    const category = await CategoryLocalService.update(id, data);
    if (canSync()) void pushUpdate(category);
    return category;
  },

  async delete(id: string): Promise<void> {
    await CategoryLocalService.delete(id);
    if (canSync()) void pushDelete(id);
  },
};
