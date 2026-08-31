import type { ILocalCategory } from '@/shared/db/localTypes';
import clsx from 'clsx';
import { Eye, EyeOff } from 'lucide-react';
import React from 'react';
import { CategorySection } from '../CategorySection';

export interface HiddenCategoriesToggleProps {
  hiddenCategories: ILocalCategory[];
  hiddenCount: number;
  showHidden: boolean;
  onToggleShowHidden: () => void;
  onToggleCollapsed: (id: string) => void;
  onHide: (id: string) => void;
  onRename: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const HiddenCategoriesToggle: React.FC<HiddenCategoriesToggleProps> = ({
  hiddenCategories,
  hiddenCount,
  showHidden,
  onToggleShowHidden,
  onToggleCollapsed,
  onHide,
  onRename,
  onDelete,
}) => {
  return (
    <div className="border-border mt-4 border-t pt-3">
      <button
        type="button"
        onClick={onToggleShowHidden}
        className={clsx(
          'flex w-full items-center gap-2 rounded-md px-2 py-1.5',
          'text-muted-foreground cursor-pointer text-xs',
          'hover:bg-accent/40 hover:text-foreground transition-colors',
        )}
      >
        {showHidden ? (
          <EyeOff size={14} className="shrink-0" />
        ) : (
          <Eye size={14} className="shrink-0" />
        )}
        <span>
          {showHidden ? 'Скрыть скрытые' : `Показать все (${hiddenCount})`}
        </span>
      </button>

      {showHidden &&
        hiddenCategories.map((cat) => (
          <CategorySection
            key={cat.id}
            category={cat}
            collapsed
            onToggleCollapsed={onToggleCollapsed}
            onHide={onHide}
            onRename={onRename}
            onDelete={onDelete}
            dimmed
            staticHeader
          />
        ))}
    </div>
  );
};
