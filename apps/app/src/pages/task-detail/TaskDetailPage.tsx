import { useTasksStore } from '@/entities/task';
import { TaskDetail } from '@/widgets/task-detail';
import clsx from 'clsx';
import { ArrowLeft } from 'lucide-react';
import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export const TaskDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isLoaded = useTasksStore((s) => s.isLoaded);
  const exists = useTasksStore((s) =>
    id ? s.tasks.some((t) => t.id === id) : false,
  );

  useEffect(() => {
    if (!useTasksStore.getState().isLoaded) {
      void useTasksStore.getState().load();
    }
  }, []);

  // When the task is deleted (here or elsewhere), go back to the list.
  useEffect(() => {
    if (isLoaded && !exists) {
      navigate('..', { replace: true });
    }
  }, [isLoaded, exists, navigate]);

  return (
    <div className="mx-auto max-w-lg">
      <button
        onClick={() => navigate(-1)}
        className={clsx(
          'text-muted-foreground hover:text-foreground',
          'mb-4 flex cursor-pointer items-center gap-1 text-sm',
        )}
      >
        <ArrowLeft size={16} />
        Назад
      </button>

      {!isLoaded ? (
        <div className="flex items-center justify-center py-16">
          <p className="text-muted-foreground text-sm">Загрузка...</p>
        </div>
      ) : exists && id ? (
        <TaskDetail taskId={id} />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 py-16">
          <p className="text-muted-foreground text-sm">Задача не найдена</p>
        </div>
      )}
    </div>
  );
};
