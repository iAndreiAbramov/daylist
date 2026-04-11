import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound, toLocalDate } from '@/shared/api/syncUtils';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import type { IFinanceEntry } from '@daylist/common';
import { useFinanceStore } from '../store/useFinanceStore';
import { FinanceLocalService } from './FinanceLocalService';

export const FinanceSyncService = {
  async sync(): Promise<void> {
    const deleted = await FinanceLocalService.getDeleted();
    for (const entry of deleted) {
      try {
        await apiClient.delete(ApiRoute.FinanceEntry(entry.id));
      } catch (e) {
        if (!isNotFound(e)) throw e;
      }
      await FinanceLocalService.hardDelete(entry.id);
    }

    const pending = await FinanceLocalService.getPending();
    for (const entry of pending) {
      const basePayload = {
        categoryId: entry.categoryId,
        amount: entry.amount,
        type: entry.type,
        description: entry.description,
        date: new Date(entry.date).toISOString(),
        currency: entry.currency,
      };
      try {
        await apiClient.patch(ApiRoute.FinanceEntry(entry.id), basePayload);
      } catch (e) {
        if (isNotFound(e)) {
          try {
            await apiClient.post(ApiRoute.FinanceEntries(), {
              id: entry.id,
              ...basePayload,
            });
          } catch (postError) {
            if (!isConflict(postError)) throw postError;
          }
        } else {
          throw e;
        }
      }
      await FinanceLocalService.markSynced(entry.id);
    }

    const response = await apiClient.get<IFinanceEntry[]>(
      ApiRoute.FinanceEntries(),
    );
    for (const se of response.data) {
      await FinanceLocalService.upsertFromServer({
        ...se,
        date: toLocalDate(se.date),
        createdAt: toLocalDate(se.createdAt),
        updatedAt: toLocalDate(se.updatedAt),
        syncStatus: 'synced',
      });
    }

    await useFinanceStore.getState().load();
  },
};
