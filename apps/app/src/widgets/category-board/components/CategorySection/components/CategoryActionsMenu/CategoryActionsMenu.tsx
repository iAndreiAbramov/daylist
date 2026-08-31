import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/DropdownMenu';
import clsx from 'clsx';
import { EyeOff, MoreVertical, Pencil } from 'lucide-react';
import React from 'react';
import { DeleteCategoryDialog } from '../DeleteCategoryDialog';

export interface CategoryActionsMenuProps {
  categoryName: string;
  onRenameStart: () => void;
  onHide: () => void;
  onDelete: () => void;
}

export const CategoryActionsMenu: React.FC<CategoryActionsMenuProps> = ({
  categoryName,
  onRenameStart,
  onHide,
  onDelete,
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={clsx(
            'flex cursor-pointer items-center rounded-md p-1',
            'text-muted-foreground hover:text-foreground',
            'opacity-0 group-hover:opacity-100',
          )}
          aria-label="Действия с категорией"
        >
          <MoreVertical size={16} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onRenameStart}>
          <Pencil size={14} />
          Переименовать
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onHide}>
          <EyeOff size={14} />
          Скрыть
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DeleteCategoryDialog
          categoryName={categoryName}
          onConfirm={onDelete}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
