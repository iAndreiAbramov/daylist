import React from 'react';

export const EmptyCategories: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16">
      <p className="text-muted-foreground text-sm">Нет категорий задач</p>
      <p className="text-muted-foreground text-xs">Создайте первую категорию</p>
    </div>
  );
};
