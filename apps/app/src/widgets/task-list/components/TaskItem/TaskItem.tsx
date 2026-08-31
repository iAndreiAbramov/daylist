import { Checkbox } from '@/shared/components/ui/Checkbox';
import type { ILocalTask } from '@/shared/db/localTypes';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import { ChevronRight, GripVertical } from 'lucide-react';
import React from 'react';

export interface TaskItemProps {
  task: ILocalTask;
  subtaskCount?: number;
  onOpen?: (id: string) => void;
  onToggle?: (id: string, completed: boolean) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  subtaskCount = 0,
  onOpen,
  onToggle,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onOpen?.(task.id)}
      className={clsx(
        'group flex cursor-pointer items-center gap-2',
        'rounded-md py-1.5 pr-2 pl-2',
        'hover:bg-accent/40 transition-colors',
        isDragging && 'opacity-40',
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        className={clsx(
          'flex shrink-0 items-center',
          'cursor-grab touch-none',
          'text-muted-foreground opacity-0 group-hover:opacity-100',
        )}
        aria-label="Перетащить задачу"
      >
        <GripVertical size={14} />
      </button>

      {/* Checkbox (расширенная hit-area: клик в paddings вокруг тоже тогглит) */}
      <label
        className={clsx(
          'flex shrink-0 items-center',
          '-m-1 cursor-pointer p-1',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <Checkbox
          checked={task.completed}
          onChange={(e) => onToggle?.(task.id, e.target.checked)}
        />
      </label>

      {/* Title */}
      <span
        className={clsx(
          'flex-1 text-sm',
          task.completed && 'text-muted-foreground line-through',
        )}
      >
        {task.title || (
          <span className="text-muted-foreground italic">Без названия</span>
        )}
      </span>

      {/* Subtask count */}
      {subtaskCount > 0 && (
        <span className="text-muted-foreground text-xs">{subtaskCount}</span>
      )}

      <ChevronRight
        size={14}
        className="text-muted-foreground shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
      />
    </div>
  );
};
