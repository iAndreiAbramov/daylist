import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/Collapsible';
import type { ILocalCategory } from '@/shared/db/localTypes';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import { ChevronRight, EyeOff, GripVertical } from 'lucide-react';
import React, { useState } from 'react';
import { CategoryActionsMenu } from './components/CategoryActionsMenu';

export interface CategorySectionProps {
  category: ILocalCategory;
  collapsed: boolean;
  onToggleCollapsed: (id: string) => void;
  onHide: (id: string) => void;
  onRename: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  /** Рендер содержимого категории (задач). Задаётся страницей. */
  renderTasks?: (categoryId: string) => React.ReactNode;
  dimmed?: boolean;
  /** When true the section is read-only (hidden category in "show all" mode). */
  staticHeader?: boolean;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  collapsed,
  onToggleCollapsed,
  onHide,
  onRename,
  onDelete,
  renderTasks,
  dimmed = false,
  staticHeader = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id, disabled: staticHeader });

  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(category.name);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleRenameStart = () => {
    setEditValue(category.name);
    setEditing(true);
  };

  const handleRenameSubmit = async () => {
    setEditing(false);
    const name = editValue.trim();
    if (name && name !== category.name) {
      await onRename(category.id, name);
    }
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void handleRenameSubmit();
    }
    if (e.key === 'Escape') {
      setEditing(false);
    }
  };

  const isOpen = !collapsed && !staticHeader;

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={(open) => {
        // Only react to user-initiated collapses when the header is interactive.
        if (!staticHeader && open === collapsed) {
          onToggleCollapsed(category.id);
        }
      }}
    >
      <div
        ref={setNodeRef}
        style={style}
        className={clsx(
          'group border-border border-b pt-2 last:border-b-0',
          isDragging && 'opacity-40',
          dimmed && 'opacity-50',
        )}
      >
        <div
          className={clsx(
            'flex items-center gap-1 px-2 py-2',
            'transition-colors',
          )}
        >
          {/* Drag handle */}
          {!staticHeader && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              className={clsx(
                'flex shrink-0 cursor-grab touch-none items-center',
                'text-muted-foreground opacity-0 group-hover:opacity-100',
              )}
              aria-label="Перетащить категорию"
            >
              <GripVertical size={14} />
            </button>
          )}

          {/* Collapse trigger */}
          {!staticHeader && (
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className={clsx(
                  'flex shrink-0 cursor-pointer items-center',
                  'text-muted-foreground hover:text-foreground',
                )}
                aria-label={isOpen ? 'Свернуть' : 'Развернуть'}
              >
                <ChevronRight
                  size={16}
                  className={clsx(
                    'transition-transform',
                    isOpen && 'rotate-90',
                  )}
                />
              </button>
            </CollapsibleTrigger>
          )}

          {/* Title / inline rename */}
          {editing ? (
            <input
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => void handleRenameSubmit()}
              onKeyDown={handleRenameKeyDown}
              className={clsx(
                'flex-1 bg-transparent text-base font-semibold outline-none',
                'text-foreground',
              )}
            />
          ) : (
            <span
              className={clsx(
                'flex-1 truncate text-left text-base font-semibold',
                'text-foreground',
              )}
            >
              {category.name}
            </span>
          )}

          {/* Actions */}
          <div className={clsx('flex shrink-0 items-center')}>
            {dimmed ? (
              <button
                type="button"
                onClick={() => onHide(category.id)}
                className={clsx(
                  'flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1',
                  'text-muted-foreground hover:text-foreground text-xs',
                )}
                title="Показать категорию"
              >
                <EyeOff size={14} />
              </button>
            ) : (
              <CategoryActionsMenu
                categoryName={category.name}
                onRenameStart={handleRenameStart}
                onHide={() => onHide(category.id)}
                onDelete={() => void onDelete(category.id)}
              />
            )}
          </div>
        </div>

        {/* Tasks */}
        {!staticHeader && (
          <CollapsibleContent>
            <div className="pr-2 pb-3 pl-6">{renderTasks?.(category.id)}</div>
          </CollapsibleContent>
        )}
      </div>
    </Collapsible>
  );
};
