import { getDb } from '@/shared/db/db';
import type { ILocalFinanceEntry } from '@/shared/db/localTypes';

export type CreateFinanceInput = Omit<
  ILocalFinanceEntry,
  'id' | 'userId' | 'createdAt' | 'updatedAt' | 'syncStatus'
>;
export type UpdateFinanceInput = Partial<
  Omit<ILocalFinanceEntry, 'id' | 'userId' | 'createdAt' | 'syncStatus'>
>;

export const FinanceLocalService = {
  async getAll(): Promise<ILocalFinanceEntry[]> {
    const db = await getDb();
    return db.getAll('financeEntries');
  },

  async getById(id: string): Promise<ILocalFinanceEntry | undefined> {
    const db = await getDb();
    return db.get('financeEntries', id);
  },

  async create(data: CreateFinanceInput): Promise<ILocalFinanceEntry> {
    const db = await getDb();
    const now = new Date();
    const entry: ILocalFinanceEntry = {
      ...data,
      id: crypto.randomUUID(),
      userId: null,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'pending',
    };
    await db.put('financeEntries', entry);
    return entry;
  },

  async update(
    id: string,
    data: UpdateFinanceInput,
  ): Promise<ILocalFinanceEntry> {
    const db = await getDb();
    const existing = await db.get('financeEntries', id);
    if (!existing) throw new Error(`FinanceEntry ${id} not found`);
    const updated: ILocalFinanceEntry = {
      ...existing,
      ...data,
      updatedAt: new Date(),
      syncStatus: 'pending',
    };
    await db.put('financeEntries', updated);
    return updated;
  },

  async delete(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('financeEntries', id);
    if (!existing) return;
    await db.put('financeEntries', { ...existing, syncStatus: 'deleted' });
  },

  async hardDelete(id: string): Promise<void> {
    const db = await getDb();
    await db.delete('financeEntries', id);
  },

  async getPending(): Promise<ILocalFinanceEntry[]> {
    const db = await getDb();
    return db.getAllFromIndex('financeEntries', 'syncStatus', 'pending');
  },

  async getDeleted(): Promise<ILocalFinanceEntry[]> {
    const db = await getDb();
    return db.getAllFromIndex('financeEntries', 'syncStatus', 'deleted');
  },

  async markSynced(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('financeEntries', id);
    if (!existing) return;
    await db.put('financeEntries', { ...existing, syncStatus: 'synced' });
  },

  async upsertFromServer(entry: ILocalFinanceEntry): Promise<void> {
    const db = await getDb();
    const existing = await db.get('financeEntries', entry.id);
    if (
      existing?.syncStatus === 'pending' ||
      existing?.syncStatus === 'deleted'
    )
      return;
    if (!existing || new Date(entry.updatedAt) > new Date(existing.updatedAt)) {
      await db.put('financeEntries', { ...entry, syncStatus: 'synced' });
    }
  },
};
