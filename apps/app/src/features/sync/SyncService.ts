import { CategorySyncService } from '@/entities/category';
import { FinanceSyncService } from '@/entities/finance-entry';
import { NotesSyncService } from '@/entities/note';
import { TasksSyncService } from '@/entities/task';
import { canSync } from '@/shared/sync/canSync';
import { useSyncStore } from '@/shared/sync/useSyncStore';
import { toast } from 'sonner';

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
    if (!canSync() || useSyncStore.getState().isSyncing) return;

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
        useSyncStore.getState().setError(true);
      } else {
        useSyncStore.getState().setError(false);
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
