import clsx from 'clsx';
import { Trash2 } from 'lucide-react';
import React from 'react';

export interface DeleteTaskButtonProps {
  confirmDelete: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onRequestConfirm: () => void;
}

export const DeleteTaskButton: React.FC<DeleteTaskButtonProps> = ({
  confirmDelete,
  onConfirm,
  onCancel,
  onRequestConfirm,
}) => {
  return (
    <div className="border-border border-t pt-4">
      {confirmDelete ? (
        <div className="flex items-center gap-2">
          <button
            onClick={onConfirm}
            className={clsx(
              'cursor-pointer rounded px-3 py-1.5',
              'bg-destructive text-destructive-foreground text-sm',
              'hover:bg-destructive/80',
            )}
          >
            Удалить задачу
          </button>
          <button
            onClick={onCancel}
            className="text-muted-foreground hover:text-foreground cursor-pointer rounded px-3 py-1.5 text-sm"
          >
            Отмена
          </button>
        </div>
      ) : (
        <button
          onClick={onRequestConfirm}
          className={clsx(
            'text-muted-foreground hover:text-destructive',
            'flex cursor-pointer items-center gap-2 text-sm',
          )}
        >
          <Trash2 size={14} />
          Удалить задачу
        </button>
      )}
    </div>
  );
};
