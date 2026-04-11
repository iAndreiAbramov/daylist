import type { ICategory, IFinanceEntry, INote, ITask } from '@daylist/common';

export type SyncStatus = 'synced' | 'pending' | 'deleted';

export interface ILocalTask extends Omit<ITask, 'userId'> {
  userId: string | null;
  syncStatus: SyncStatus;
}

export interface ILocalNote extends Omit<INote, 'userId'> {
  userId: string | null;
  syncStatus: SyncStatus;
}

export interface ILocalFinanceEntry extends Omit<IFinanceEntry, 'userId'> {
  userId: string | null;
  syncStatus: SyncStatus;
}

export interface ILocalCategory extends Omit<ICategory, 'userId'> {
  userId: string | null;
  syncStatus: SyncStatus;
}
