import { getDb } from '@/shared/db/db';
import type { ILocalTask } from '@/shared/db/localTypes';

export type CreateTaskInput = Omit<
  ILocalTask,
  'id' | 'userId' | 'createdAt' | 'updatedAt' | 'syncStatus'
>;
export type UpdateTaskInput = Partial<
  Omit<ILocalTask, 'id' | 'userId' | 'createdAt' | 'syncStatus'>
>;

export const TasksLocalService = {
  async getAll(): Promise<ILocalTask[]> {
    const db = await getDb();
    return db.getAll('tasks');
  },

  async getById(id: string): Promise<ILocalTask | undefined> {
    const db = await getDb();
    return db.get('tasks', id);
  },

  async create(data: CreateTaskInput): Promise<ILocalTask> {
    const db = await getDb();
    const now = new Date();
    const task: ILocalTask = {
      ...data,
      id: crypto.randomUUID(),
      userId: null,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'pending',
    };
    await db.put('tasks', task);
    return task;
  },

  async update(id: string, data: UpdateTaskInput): Promise<ILocalTask> {
    const db = await getDb();
    const existing = await db.get('tasks', id);
    if (!existing) throw new Error(`Task ${id} not found`);
    const updated: ILocalTask = {
      ...existing,
      ...data,
      updatedAt: new Date(),
      syncStatus: 'pending',
    };
    await db.put('tasks', updated);
    return updated;
  },

  async delete(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('tasks', id);
    if (!existing) return;
    await db.put('tasks', { ...existing, syncStatus: 'deleted' });
  },

  async hardDelete(id: string): Promise<void> {
    const db = await getDb();
    await db.delete('tasks', id);
  },

  async getPending(): Promise<ILocalTask[]> {
    const db = await getDb();
    return db.getAllFromIndex('tasks', 'syncStatus', 'pending');
  },

  async getDeleted(): Promise<ILocalTask[]> {
    const db = await getDb();
    return db.getAllFromIndex('tasks', 'syncStatus', 'deleted');
  },

  async markSynced(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('tasks', id);
    if (!existing) return;
    await db.put('tasks', { ...existing, syncStatus: 'synced' });
  },

  async upsertFromServer(task: ILocalTask): Promise<void> {
    const db = await getDb();
    const existing = await db.get('tasks', task.id);
    if (
      existing?.syncStatus === 'pending' ||
      existing?.syncStatus === 'deleted'
    )
      return;
    if (!existing || new Date(task.updatedAt) > new Date(existing.updatedAt)) {
      await db.put('tasks', { ...task, syncStatus: 'synced' });
    }
  },
};
