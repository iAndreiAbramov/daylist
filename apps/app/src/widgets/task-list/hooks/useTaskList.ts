import { useTasksStore } from '@/entities/task';
import type { ILocalTask } from '@/shared/db/localTypes';
import { useAutoResizeTextarea } from '@/shared/hooks/useAutoResizeTextarea';
import { useReorder } from '@/shared/hooks/useReorder';
import { AppRoute } from '@/shared/routing/AppRoute';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export interface UseTaskListResult {
  topLevelTasks: ILocalTask[];
  subtaskCountByParent: Map<string, number>;
  activeTask: ILocalTask | undefined;
  sensors: ReturnType<typeof useReorder<ILocalTask>>['sensors'];
  handleDragStart: ReturnType<typeof useReorder<ILocalTask>>['handleDragStart'];
  handleDragEnd: ReturnType<typeof useReorder<ILocalTask>>['handleDragEnd'];
  // add task
  newTaskTitle: string;
  newTaskRef: ReturnType<typeof useAutoResizeTextarea<HTMLTextAreaElement>>;
  setNewTaskTitle: (v: string) => void;
  handleAddTask: () => Promise<void>;
  handleNewTaskKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  handleOpen: (id: string) => void;
  handleToggle: (id: string, completed: boolean) => void;
}

export const useTaskList = (categoryId: string): UseTaskListResult => {
  const { tasks, create, setTasks, update } = useTasksStore();
  const navigate = useNavigate();

  const [newTaskTitle, setNewTaskTitle] = useState('');

  const newTaskRef = useAutoResizeTextarea<HTMLTextAreaElement>(newTaskTitle);

  const categoryTasks = tasks.filter((t) => t.categoryId === categoryId);

  const topLevelTasks = categoryTasks
    .filter((t) => !t.parentId)
    .sort((a, b) => a.position - b.position);

  const subtaskCountByParent = new Map<string, number>();
  for (const t of categoryTasks) {
    if (t.parentId) {
      subtaskCountByParent.set(
        t.parentId,
        (subtaskCountByParent.get(t.parentId) ?? 0) + 1,
      );
    }
  }

  const {
    sensors,
    activeItem: activeTask,
    handleDragStart,
    handleDragEnd,
  } = useReorder<ILocalTask>({
    items: tasks,
    sortedItems: topLevelTasks,
    setItems: setTasks,
    updatePosition: (id, position) => void update(id, { position }),
  });

  const getMaxTopLevelPosition = () =>
    topLevelTasks.reduce((max, t) => Math.max(max, t.position), -1);

  const handleAddTask = async () => {
    const title = newTaskTitle.trim();
    if (!title) return;
    setNewTaskTitle('');
    await create({
      title,
      categoryId,
      parentId: null,
      completed: false,
      position: getMaxTopLevelPosition() + 1,
    });
  };

  const handleNewTaskKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleAddTask();
    }
    if (e.key === 'Escape') {
      setNewTaskTitle('');
    }
  };

  const handleOpen = (id: string) => {
    navigate(AppRoute.TaskDetail(id));
  };

  const handleToggle = (id: string, completed: boolean) => {
    void update(id, { completed });
  };

  return {
    topLevelTasks,
    subtaskCountByParent,
    activeTask,
    sensors,
    handleDragStart,
    handleDragEnd,
    newTaskTitle,
    newTaskRef,
    setNewTaskTitle,
    handleAddTask,
    handleNewTaskKeyDown,
    handleOpen,
    handleToggle,
  };
};
