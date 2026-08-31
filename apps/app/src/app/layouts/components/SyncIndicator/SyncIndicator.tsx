import { SyncService } from '@/features/sync';
import { useSyncStore } from '@/shared/sync/useSyncStore';
import * as Tooltip from '@radix-ui/react-tooltip';
import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';
import React from 'react';

export const SyncIndicator: React.FC = () => {
  const isOnline = useSyncStore((s) => s.isOnline);
  const isSyncing = useSyncStore((s) => s.isSyncing);
  const lastSyncedAt = useSyncStore((s) => s.lastSyncedAt);
  const hasError = useSyncStore((s) => s.hasError);

  const isSynced = isOnline && lastSyncedAt !== null && !hasError;

  const label = isSyncing
    ? 'Синхронизация...'
    : hasError
      ? 'Повторить синхронизацию'
      : isSynced
        ? 'Синхронизировано'
        : 'Офлайн — данные сохраняются локально';

  const dotColor = hasError
    ? 'bg-rose-500'
    : isSynced
      ? 'bg-emerald-400'
      : 'bg-amber-400';

  const handleClick = () => {
    void SyncService.sync();
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            onClick={handleClick}
            aria-label={label}
            className={clsx(
              'fixed top-3 right-3 z-40',
              'flex items-center justify-center',
              'size-6 rounded-full',
              'cursor-pointer',
            )}
          >
            {isSyncing ? (
              <LoaderCircle size={12} className="animate-spin text-amber-400" />
            ) : (
              <div className={clsx('size-2.5 rounded-full', dotColor)} />
            )}
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="left"
            sideOffset={6}
            className={clsx(
              'rounded-md px-2.5 py-1.5',
              'bg-foreground text-background text-xs',
              'select-none',
            )}
          >
            {label}
            <Tooltip.Arrow className="fill-foreground" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
};
