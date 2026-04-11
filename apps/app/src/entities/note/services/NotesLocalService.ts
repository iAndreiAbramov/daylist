import { getDb } from '@/shared/db/db';
import type { ILocalNote } from '@/shared/db/localTypes';

export type CreateNoteInput = Omit<
  ILocalNote,
  'id' | 'userId' | 'createdAt' | 'updatedAt' | 'syncStatus'
>;
export type UpdateNoteInput = Partial<
  Omit<ILocalNote, 'id' | 'userId' | 'createdAt' | 'syncStatus'>
>;

export const NotesLocalService = {
  async getAll(): Promise<ILocalNote[]> {
    const db = await getDb();
    return db.getAll('notes');
  },

  async getById(id: string): Promise<ILocalNote | undefined> {
    const db = await getDb();
    return db.get('notes', id);
  },

  async create(data: CreateNoteInput): Promise<ILocalNote> {
    const db = await getDb();
    const now = new Date();
    const note: ILocalNote = {
      ...data,
      id: crypto.randomUUID(),
      userId: null,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'pending',
    };
    await db.put('notes', note);
    return note;
  },

  async update(id: string, data: UpdateNoteInput): Promise<ILocalNote> {
    const db = await getDb();
    const existing = await db.get('notes', id);
    if (!existing) throw new Error(`Note ${id} not found`);
    const updated: ILocalNote = {
      ...existing,
      ...data,
      updatedAt: new Date(),
      syncStatus: 'pending',
    };
    await db.put('notes', updated);
    return updated;
  },

  async delete(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('notes', id);
    if (!existing) return;
    await db.put('notes', { ...existing, syncStatus: 'deleted' });
  },

  async hardDelete(id: string): Promise<void> {
    const db = await getDb();
    await db.delete('notes', id);
  },

  async getPending(): Promise<ILocalNote[]> {
    const db = await getDb();
    return db.getAllFromIndex('notes', 'syncStatus', 'pending');
  },

  async getDeleted(): Promise<ILocalNote[]> {
    const db = await getDb();
    return db.getAllFromIndex('notes', 'syncStatus', 'deleted');
  },

  async markSynced(id: string): Promise<void> {
    const db = await getDb();
    const existing = await db.get('notes', id);
    if (!existing) return;
    await db.put('notes', { ...existing, syncStatus: 'synced' });
  },

  async upsertFromServer(note: ILocalNote): Promise<void> {
    const db = await getDb();
    const existing = await db.get('notes', note.id);
    if (
      existing?.syncStatus === 'pending' ||
      existing?.syncStatus === 'deleted'
    )
      return;
    if (!existing || new Date(note.updatedAt) > new Date(existing.updatedAt)) {
      await db.put('notes', { ...note, syncStatus: 'synced' });
    }
  },
};
