import clsx from 'clsx';
import { Plus } from 'lucide-react';
import React from 'react';

export interface AddCategoryInputProps {
  isAdding: boolean;
  newName: string;
  newNameRef: React.RefObject<HTMLTextAreaElement | null>;
  onNewNameChange: (v: string) => void;
  onStartAdding: () => void;
  onAdd: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export const AddCategoryInput: React.FC<AddCategoryInputProps> = ({
  isAdding,
  newName,
  newNameRef,
  onNewNameChange,
  onStartAdding,
  onAdd,
  onKeyDown,
}) => {
  return (
    <div className="mt-2">
      {isAdding ? (
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Plus size={14} className="text-muted-foreground shrink-0" />
          <textarea
            ref={newNameRef}
            rows={1}
            autoFocus
            value={newName}
            onChange={(e) => onNewNameChange(e.target.value)}
            onBlur={onAdd}
            onKeyDown={onKeyDown}
            placeholder="Название категории..."
            className={clsx(
              'flex-1 resize-none bg-transparent text-sm',
              'overflow-hidden leading-6 outline-none',
              'text-foreground placeholder:text-muted-foreground',
            )}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={onStartAdding}
          className={clsx(
            'flex w-full items-center gap-2 rounded-md px-2 py-1.5',
            'text-muted-foreground cursor-pointer text-sm',
            'hover:bg-accent/40 hover:text-foreground transition-colors',
          )}
        >
          <Plus size={14} />
          <span>Новая категория</span>
        </button>
      )}
    </div>
  );
};
