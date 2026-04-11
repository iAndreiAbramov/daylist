import { type DBSchema, type IDBPDatabase, openDB } from 'idb';
import type {
  ILocalCategory,
  ILocalFinanceEntry,
  ILocalNote,
  ILocalTask,
  SyncStatus,
} from './localTypes';

interface DaylistDBSchema extends DBSchema {
  tasks: {
    key: string;
    value: ILocalTask;
    indexes: { syncStatus: SyncStatus };
  };
  notes: {
    key: string;
    value: ILocalNote;
    indexes: { syncStatus: SyncStatus };
  };
  financeEntries: {
    key: string;
    value: ILocalFinanceEntry;
    indexes: { syncStatus: SyncStatus };
  };
  categories: {
    key: string;
    value: ILocalCategory;
    indexes: { syncStatus: SyncStatus };
  };
}

export type DaylistDB = IDBPDatabase<DaylistDBSchema>;

let dbPromise: Promise<DaylistDB> | null = null;

export const getDb = (): Promise<DaylistDB> => {
  if (!dbPromise) {
    dbPromise = openDB<DaylistDBSchema>('daylist', 1, {
      upgrade(db) {
        const tasks = db.createObjectStore('tasks', { keyPath: 'id' });
        tasks.createIndex('syncStatus', 'syncStatus');

        const notes = db.createObjectStore('notes', { keyPath: 'id' });
        notes.createIndex('syncStatus', 'syncStatus');

        const financeEntries = db.createObjectStore('financeEntries', {
          keyPath: 'id',
        });
        financeEntries.createIndex('syncStatus', 'syncStatus');

        const categories = db.createObjectStore('categories', {
          keyPath: 'id',
        });
        categories.createIndex('syncStatus', 'syncStatus');
      },
    });
  }
  return dbPromise;
};

export const clearDb = async (): Promise<void> => {
  const db = await getDb();
  const tx = db.transaction(
    ['tasks', 'notes', 'financeEntries', 'categories'],
    'readwrite',
  );
  await Promise.all([
    tx.objectStore('tasks').clear(),
    tx.objectStore('notes').clear(),
    tx.objectStore('financeEntries').clear(),
    tx.objectStore('categories').clear(),
    tx.done,
  ]);
};
