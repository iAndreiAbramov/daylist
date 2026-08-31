import { Checkbox } from '@/shared/components/ui/Checkbox';
import clsx from 'clsx';
import React from 'react';

export interface TaskDetailHeaderProps {
  completed: boolean;
  title: string;
  isEditing: boolean;
  editTitle: string;
  titleRef: React.RefObject<HTMLTextAreaElement | null>;
  onToggle: (completed: boolean) => void;
  onEditTitleChange: (v: string) => void;
  onStartEdit: () => void;
  onCommitTitle: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export const TaskDetailHeader: React.FC<TaskDetailHeaderProps> = ({
  completed,
  title,
  isEditing,
  editTitle,
  titleRef,
  onToggle,
  onEditTitleChange,
  onStartEdit,
  onCommitTitle,
  onKeyDown,
}) => {
  return (
    <div className="flex items-start gap-3">
      <Checkbox
        checked={completed}
        onChange={(e) => onToggle(e.target.checked)}
        className="mt-1"
      />
      {isEditing ? (
        <textarea
          ref={titleRef}
          autoFocus
          rows={1}
          value={editTitle}
          onChange={(e) => onEditTitleChange(e.target.value)}
          onBlur={onCommitTitle}
          onKeyDown={onKeyDown}
          className={clsx(
            'flex-1 resize-none bg-transparent text-lg font-semibold',
            'overflow-hidden leading-7 outline-none',
            'text-foreground',
          )}
        />
      ) : (
        <span
          onClick={onStartEdit}
          className={clsx(
            'flex-1 cursor-text break-words whitespace-pre-wrap',
            'text-lg leading-7 font-semibold',
            completed
              ? 'text-muted-foreground line-through'
              : 'text-foreground',
          )}
        >
          {title || (
            <span className="text-muted-foreground italic">Без названия</span>
          )}
        </span>
      )}
    </div>
  );
};
