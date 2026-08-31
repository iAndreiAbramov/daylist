import { useCategoriesStore } from '@/entities/category';
import { useTasksStore } from '@/entities/task';
import { CategoryBoard } from '@/widgets/category-board';
import { TaskList } from '@/widgets/task-list';
import React, { useEffect } from 'react';
import { TasksLoading } from './components/TasksLoading';

export const TasksPage: React.FC = () => {
  const categoriesLoaded = useCategoriesStore((s) => s.isLoaded);
  const tasksLoaded = useTasksStore((s) => s.isLoaded);

  useEffect(() => {
    if (!useCategoriesStore.getState().isLoaded) {
      void useCategoriesStore.getState().load();
    }
    if (!useTasksStore.getState().isLoaded) {
      void useTasksStore.getState().load();
    }
  }, []);

  const isLoading = !categoriesLoaded || !tasksLoaded;

  return (
    <div className="py-3">
      {isLoading ? (
        <TasksLoading />
      ) : (
        <CategoryBoard
          renderTasks={(categoryId) => <TaskList categoryId={categoryId} />}
        />
      )}
    </div>
  );
};
