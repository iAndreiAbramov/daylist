import { initAuthListeners, useAuthStore } from '@/entities/auth';
import { useCategoriesStore } from '@/entities/category';
import { useFinanceStore } from '@/entities/finance-entry';
import { useNotesStore } from '@/entities/note';
import { useTasksStore } from '@/entities/task';
import { AuthModal } from '@/features/auth-modal';
import {
  DeviceTrustPrompt,
  useDeviceTrustStore,
} from '@/features/device-trust';
import { SyncService } from '@/features/sync';
import clsx from 'clsx';
import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import { router } from './router';

export const App: React.FC = () => {
  useEffect(() => initAuthListeners(), []);

  useEffect(() => SyncService.init(), []);

  const trust = useDeviceTrustStore((s) => s.trust);
  const setTrust = useDeviceTrustStore((s) => s.setTrust);
  const authStatus = useAuthStore((s) => s.authStatus);

  useEffect(() => {
    if (authStatus === 'loggedIn') {
      void SyncService.sync();
    } else {
      useCategoriesStore.getState().reset();
      useTasksStore.getState().reset();
      useNotesStore.getState().reset();
      useFinanceStore.getState().reset();
    }
  }, [authStatus]);

  if (trust === 'unknown') {
    return <DeviceTrustPrompt />;
  }

  if (trust === 'shared' && authStatus === 'loggedOut') {
    return (
      <>
        <div
          className={clsx(
            'flex items-center justify-center',
            'h-svh',
            'bg-background',
          )}
        />
        <AuthModal
          open
          // closing is intentionally blocked on shared devices
          onOpenChange={() => {}}
          footer={
            <button
              type="button"
              onClick={() => setTrust('personal')}
              className="text-muted-foreground hover:text-foreground w-full pt-2 text-center text-xs transition-colors"
            >
              Это моё личное устройство — работать офлайн
            </button>
          }
        />
        <Toaster position="bottom-right" />
      </>
    );
  }

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="bottom-right" />
    </>
  );
};
