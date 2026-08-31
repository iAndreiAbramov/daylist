import clsx from 'clsx';
import React from 'react';

export interface CategorySelectProps {
  categoryId: string;
  categories: { id: string; name: string }[];
  canMove: boolean;
  categoryName: string | undefined;
  onMove: (newCategoryId: string) => void;
}

export const CategorySelect: React.FC<CategorySelectProps> = ({
  categoryId,
  categories,
  canMove,
  categoryName,
  onMove,
}) => {
  return (
    <section>
      <h2 className="text-muted-foreground mb-2 text-xs font-medium tracking-wider uppercase">
        Категория
      </h2>
      {canMove ? (
        <select
          value={categoryId}
          onChange={(e) => onMove(e.target.value)}
          className={clsx(
            'w-full cursor-pointer appearance-none rounded-lg',
            'border-border bg-card border px-4 py-3',
            'text-foreground text-sm outline-none',
          )}
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      ) : (
        <div className="border-border bg-card rounded-lg border px-4 py-3">
          <span className="text-foreground text-sm">
            {categoryName ?? 'Без категории'}
          </span>
        </div>
      )}
    </section>
  );
};
