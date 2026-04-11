import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound, toLocalDate } from '@/shared/api/syncUtils';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import type { ICategory } from '@daylist/common';
import { useCategoriesStore } from '../store/useCategoriesStore';
import { CategoryLocalService } from './CategoryLocalService';

export const CategorySyncService = {
  async sync(): Promise<void> {
    const deleted = await CategoryLocalService.getDeleted();
    for (const category of deleted) {
      try {
        await apiClient.delete(ApiRoute.Category(category.id));
      } catch (e) {
        if (!isNotFound(e)) throw e;
      }
      await CategoryLocalService.hardDelete(category.id);
    }

    const pending = await CategoryLocalService.getPending();
    for (const category of pending) {
      const basePayload = {
        name: category.name,
        type: category.type,
        position: category.position,
      };
      try {
        await apiClient.patch(ApiRoute.Category(category.id), basePayload);
      } catch (e) {
        if (isNotFound(e)) {
          try {
            await apiClient.post(ApiRoute.Categories(), {
              id: category.id,
              ...basePayload,
            });
          } catch (postError) {
            if (!isConflict(postError)) throw postError;
          }
        } else {
          throw e;
        }
      }
      await CategoryLocalService.markSynced(category.id);
    }

    const response = await apiClient.get<ICategory[]>(ApiRoute.Categories());
    for (const sc of response.data) {
      await CategoryLocalService.upsertFromServer({
        ...sc,
        createdAt: toLocalDate(sc.createdAt),
        updatedAt: toLocalDate(sc.updatedAt),
        syncStatus: 'synced',
      });
    }

    await useCategoriesStore.getState().load();
  },
};
