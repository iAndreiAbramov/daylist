import type { ILocalCategory } from '@/shared/db/localTypes';
import { DragOverlay } from '@dnd-kit/core';
import clsx from 'clsx';
import { GripVertical } from 'lucide-react';
import React from 'react';

export interface CategoryDragOverlayProps {
  category: ILocalCategory | undefined;
}

export const CategoryDragOverlay: React.FC<CategoryDragOverlayProps> = ({
  category,
}) => {
  return (
    <DragOverlay>
      {category && (
        <div
          className={clsx(
            'flex items-center gap-2 rounded-md px-2 py-2',
            'border-border bg-card border shadow-lg',
          )}
        >
          <GripVertical size={14} className="text-muted-foreground" />
          <span className="text-sm font-semibold">{category.name}</span>
        </div>
      )}
    </DragOverlay>
  );
};
