import type { ILocalTask } from '@/shared/db/localTypes';
import { create } from 'zustand';
import { TasksApiService } from '../services/TasksApiService';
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
    const task = await TasksApiService.create(data);
    set((state) => ({ tasks: [...state.tasks, task] }));
    return task;
  },

  update: async (id, data) => {
    const updated = await TasksApiService.update(id, data);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
    }));
  },

  remove: async (id) => {
    await TasksApiService.delete(id);
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
  },
}));
