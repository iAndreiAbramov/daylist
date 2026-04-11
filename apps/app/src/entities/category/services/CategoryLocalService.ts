import { getDb } from '@/shared/db/db';
import type { ILocalCategory } from '@/shared/db/localTypes';

export type CreateCategoryInput = Omit<
  ILocalCategory,
  'id' | 'userId' | 'createdAt' | 'updatedAt' | 'syncStatus'
>;
export type UpdateCategoryInput = Partial<
  Omit<ILocalCategory, 'id' | 'userId' | 'createdAt' | 'syncStatus'>
>;

export const CategoryLocalService = {
  async getAll(): Promise<ILocalCategory[]> {
    const db = await getDb();
    return db.getAll('categories');
  },

  async getById(id: string): Promise<ILocalCategory | undefined> {
    const db = await getDb();
    return db.get('categories', id);
  },

  async create(data: CreateCategoryInput): Promise<ILocalCategory> {
    const db = await getDb();
    const now = new Date();
    const category: ILocalCategory = {
      ...data,
      id: crypto.randomUUID(),
      userId: null,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'pending',
    };
    await db.put('categories', category);
    return category;
  },

  async update(id: string, data: UpdateCategoryInput): Promise<ILocalCategory> {
    const db = await getDb();
    const existing = await db.get('categories', id);
    if (!existing) throw new Error(`Category ${id} not found`);
    const updated: ILocalCategory = {
      ...existing,
      ...data,
      updatedAt: new Date(),
      syncStatus: 'pending',
    };
    await db.put('categories', updated);
    return updated;
  },

  async delete(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('categories', id);
    if (!existing) return;
    await db.put('categories', { ...existing, syncStatus: 'deleted' });
  },

  async hardDelete(id: string): Promise<void> {
    const db = await getDb();
    await db.delete('categories', id);
  },

  async getPending(): Promise<ILocalCategory[]> {
    const db = await getDb();
    return db.getAllFromIndex('categories', 'syncStatus', 'pending');
  },

  async getDeleted(): Promise<ILocalCategory[]> {
    const db = await getDb();
    return db.getAllFromIndex('categories', 'syncStatus', 'deleted');
  },

  async markSynced(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('categories', id);
    if (!existing) return;
    await db.put('categories', { ...existing, syncStatus: 'synced' });
  },

  async upsertFromServer(category: ILocalCategory): Promise<void> {
    const db = await getDb();
    const existing = await db.get('categories', category.id);
    if (
      existing?.syncStatus === 'pending' ||
      existing?.syncStatus === 'deleted'
    )
      return;
    if (
      !existing ||
      new Date(category.updatedAt) > new Date(existing.updatedAt)
    ) {
      await db.put('categories', { ...category, syncStatus: 'synced' });
    }
  },
};
