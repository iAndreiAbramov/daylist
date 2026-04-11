import { CategorySyncService } from '@/entities/category';
import { FinanceSyncService } from '@/entities/finance-entry';
import { NotesSyncService } from '@/entities/note';
import { TasksSyncService } from '@/entities/task';
import { getStoredTokens } from '@/shared/api/apiClient';
import { toast } from 'sonner';
import { useSyncStore } from './store/useSyncStore';

class SyncServiceClass {
  init(): () => void {
    const handleOnline = () => {
      useSyncStore.getState().setOnline(true);
      void this.sync();
    };
    const handleOffline = () => {
      useSyncStore.getState().setOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }

  async sync(): Promise<void> {
    const { accessToken } = getStoredTokens();
    if (!accessToken || !navigator.onLine || useSyncStore.getState().isSyncing)
      return;

    useSyncStore.getState().setSyncing(true);

    try {
      const errors: string[] = [];

      await this.runStep('категорий', () => CategorySyncService.sync(), errors);
      await this.runStep('задач', () => TasksSyncService.sync(), errors);
      await this.runStep('заметок', () => NotesSyncService.sync(), errors);
      await this.runStep('финансов', () => FinanceSyncService.sync(), errors);

      useSyncStore.getState().setLastSyncedAt(new Date());

      if (errors.length > 0) {
        toast.error(`Ошибка синхронизации: ${errors.join(', ')}`);
      }
    } finally {
      useSyncStore.getState().setSyncing(false);
    }
  }

  private async runStep(
    label: string,
    step: () => Promise<void>,
    errors: string[],
  ): Promise<void> {
    try {
      await step();
    } catch {
      errors.push(label);
    }
  }
}

export const SyncService = new SyncServiceClass();
