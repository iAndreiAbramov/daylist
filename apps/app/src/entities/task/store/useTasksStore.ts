import type { ILocalTask } from '@/shared/db/localTypes';
import { create } from 'zustand';
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from '../services/TasksLocalService';
import { TasksLocalService } from '../services/TasksLocalService';

interface TasksState {
  tasks: ILocalTask[];
  isLoaded: boolean;
  load: () => Promise<void>;
  reset: () => void;
  setTasks: (tasks: ILocalTask[]) => void;
  create: (data: CreateTaskInput) => Promise<ILocalTask>;
  update: (id: string, data: UpdateTaskInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useTasksStore = create<TasksState>((set) => ({
  tasks: [],
  isLoaded: false,

  load: async () => {
    const tasks = await TasksLocalService.getAll();
    set({
      tasks: tasks.filter((t) => t.syncStatus !== 'deleted'),
      isLoaded: true,
    });
  },

  reset: () => set({ tasks: [], isLoaded: false }),

  setTasks: (tasks) => set({ tasks }),

  create: async (data) => {
    const task = await TasksLocalService.create(data);
    set((state) => ({ tasks: [...state.tasks, task] }));
    return task;
  },

  update: async (id, data) => {
    const updated = await TasksLocalService.update(id, data);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
    }));
  },

  remove: async (id) => {
    await TasksLocalService.delete(id);
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
  },
}));
