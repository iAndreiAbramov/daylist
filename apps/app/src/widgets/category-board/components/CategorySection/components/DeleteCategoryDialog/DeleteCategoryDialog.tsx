import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/Dialog';
import { DropdownMenuItem } from '@/shared/components/ui/DropdownMenu';
import clsx from 'clsx';
import { Trash2 } from 'lucide-react';
import React from 'react';

export interface DeleteCategoryDialogProps {
  categoryName: string;
  onConfirm: () => void;
}

/**
 * Delete confirmation dialog, triggered from within the category actions
 * dropdown menu. Renders a destructive dropdown item that opens the dialog.
 */
export const DeleteCategoryDialog: React.FC<DeleteCategoryDialogProps> = ({
  categoryName,
  onConfirm,
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <DropdownMenuItem
          variant="destructive"
          onSelect={(e) => e.preventDefault()}
        >
          <Trash2 size={14} />
          Удалить
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Удалить категорию?</DialogTitle>
          <DialogDescription>
            Категория «{categoryName}» и все её задачи будут удалены. Это
            действие нельзя отменить.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <button
              type="button"
              className={clsx(
                'cursor-pointer rounded-md px-3 py-1.5 text-sm',
                'border-border text-foreground border',
                'hover:bg-accent transition-colors',
              )}
            >
              Отмена
            </button>
          </DialogClose>
          <DialogClose asChild>
            <button
              type="button"
              onClick={onConfirm}
              className={clsx(
                'cursor-pointer rounded-md px-3 py-1.5 text-sm',
                'bg-destructive text-destructive-foreground',
                'hover:bg-destructive/90 transition-colors',
              )}
            >
              Удалить
            </button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
