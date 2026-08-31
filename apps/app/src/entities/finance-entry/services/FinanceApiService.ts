import { apiClient } from '@/shared/api/apiClient';
import { isConflict, isNotFound } from '@/shared/api/syncUtils';
import type { ILocalFinanceEntry } from '@/shared/db/localTypes';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import { canSync } from '@/shared/sync/canSync';
import { useSyncStore } from '@/shared/sync/useSyncStore';
import { toast } from 'sonner';
import type {
  CreateFinanceInput,
  UpdateFinanceInput,
} from './FinanceLocalService';
import { FinanceLocalService } from './FinanceLocalService';

const toPayload = (entry: ILocalFinanceEntry) => ({
  categoryId: entry.categoryId,
  amount: entry.amount,
  type: entry.type,
  description: entry.description,
  date: new Date(entry.date).toISOString(),
  currency: entry.currency,
});

const reportError = (): void => {
  toast.error('Не удалось синхронизировать финансовую запись');
  useSyncStore.getState().setError(true);
};

const pushCreate = async (entry: ILocalFinanceEntry): Promise<void> => {
  try {
    await apiClient.post(ApiRoute.FinanceEntries(), {
      id: entry.id,
      ...toPayload(entry),
    });
    await FinanceLocalService.markSynced(entry.id);
  } catch (e) {
    if (isConflict(e) || isNotFound(e)) return;
    reportError();
  }
};

const pushUpdate = async (entry: ILocalFinanceEntry): Promise<void> => {
  try {
    await apiClient.patch(ApiRoute.FinanceEntry(entry.id), toPayload(entry));
    await FinanceLocalService.markSynced(entry.id);
  } catch (e) {
    if (isNotFound(e)) return;
    reportError();
  }
};

const pushDelete = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(ApiRoute.FinanceEntry(id));
    await FinanceLocalService.hardDelete(id);
  } catch (e) {
    if (isNotFound(e)) {
      await FinanceLocalService.hardDelete(id);
      return;
    }
    reportError();
  }
};

export const FinanceApiService = {
  async create(data: CreateFinanceInput): Promise<ILocalFinanceEntry> {
    const entry = await FinanceLocalService.create(data);
    if (canSync()) void pushCreate(entry);
    return entry;
  },

  async update(
    id: string,
    data: UpdateFinanceInput,
  ): Promise<ILocalFinanceEntry> {
    const entry = await FinanceLocalService.update(id, data);
    if (canSync()) void pushUpdate(entry);
    return entry;
  },

  async delete(id: string): Promise<void> {
    await FinanceLocalService.delete(id);
    if (canSync()) void pushDelete(id);
  },
};
