import { Checkbox } from '@/shared/components/ui/Checkbox';
import type { ILocalTask } from '@/shared/db/localTypes';
import { useAutoResizeTextarea } from '@/shared/hooks/useAutoResizeTextarea';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import { GripVertical, X } from 'lucide-react';
import React, { useState } from 'react';

export interface SubtaskItemProps {
  task: ILocalTask;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onTitleChange: (id: string, title: string) => void;
}

export const SubtaskItem: React.FC<SubtaskItemProps> = ({
  task,
  onToggle,
  onDelete,
  onTitleChange,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const textareaRef = useAutoResizeTextarea<HTMLTextAreaElement>(editTitle);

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

  const commit = () => {
    setIsEditing(false);
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== task.title) {
      onTitleChange(task.id, trimmed);
    } else {
      setEditTitle(task.title);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commit();
    }
    if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'group flex items-center gap-2',
        'rounded-md px-2 py-1.5',
        'hover:bg-accent/40 transition-colors',
        isDragging && 'opacity-40',
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className={clsx(
          'flex shrink-0 items-center',
          'cursor-grab touch-none',
          'text-muted-foreground opacity-0 group-hover:opacity-100',
        )}
        aria-label="Перетащить подзадачу"
      >
        <GripVertical size={14} />
      </button>

      {/* Checkbox (расширенная hit-area: клик в paddings вокруг тоже тогглит) */}
      <label
        className={clsx('flex shrink-0', 'cursor-pointer p-1')}
        onClick={(e) => e.stopPropagation()}
      >
        <Checkbox
          checked={task.completed}
          onChange={(e) => onToggle(task.id, e.target.checked)}
        />
      </label>

      {/* Title */}
      {isEditing ? (
        <textarea
          ref={textareaRef}
          autoFocus
          rows={1}
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          className={clsx(
            'flex-1 resize-none bg-transparent text-sm',
            'overflow-hidden leading-6 outline-none',
            'text-foreground',
          )}
        />
      ) : (
        <span
          onClick={() => setIsEditing(true)}
          className={clsx(
            'flex-1 cursor-text text-sm leading-6 break-words whitespace-pre-wrap',
            task.completed && 'text-muted-foreground line-through',
          )}
        >
          {task.title || (
            <span className="text-muted-foreground italic">Без названия</span>
          )}
        </span>
      )}

      {/* Delete */}
      <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100">
        {confirmDelete ? (
          <>
            <button
              onClick={() => onDelete(task.id)}
              className={clsx(
                'cursor-pointer rounded px-1.5 py-0.5',
                'bg-destructive text-destructive-foreground text-xs',
                'hover:bg-destructive/80',
              )}
            >
              Удалить
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-muted-foreground hover:text-foreground cursor-pointer rounded px-1.5 py-0.5 text-xs"
            >
              Отмена
            </button>
          </>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            title="Удалить подзадачу"
            className="text-muted-foreground hover:text-destructive cursor-pointer p-0.5"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
};
