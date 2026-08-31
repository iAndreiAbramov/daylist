import { ScrollArea } from '@/shared/components/ui/ScrollArea';
import clsx from 'clsx';
import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SyncIndicator } from './components/SyncIndicator';
import { TabBar } from './components/TabBar';

export const AppLayout: React.FC = () => {
  return (
    <>
      <div
        className={clsx('flex', 'max-w-content mx-auto h-svh', 'bg-background')}
      >
        <Sidebar />
        <main className="flex min-h-0 flex-1 flex-col">
          <Header />
          <ScrollArea className="min-h-0 flex-1">
            {/* pb-16 on mobile leaves room for the fixed TabBar. */}
            <div className="px-4 pt-6 pb-16 md:px-6 md:pb-0">
              <Outlet />
            </div>
          </ScrollArea>
        </main>
      </div>
      <TabBar />
      <SyncIndicator />
    </>
  );
};
