import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import React from 'react';
import { AddCategoryInput } from './components/AddCategoryInput';
import { CategoryDragOverlay } from './components/CategoryDragOverlay';
import { CategorySection } from './components/CategorySection';
import { EmptyCategories } from './components/EmptyCategories';
import { HiddenCategoriesToggle } from './components/HiddenCategoriesToggle';
import { useCategoryBoard } from './hooks/useCategoryBoard';

export interface CategoryBoardProps {
  /** Рендер содержимого категории (задач). Определяется страницей. */
  renderTasks?: (categoryId: string) => React.ReactNode;
}

export const CategoryBoard: React.FC<CategoryBoardProps> = ({
  renderTasks,
}) => {
  const {
    visibleCategories,
    hiddenCategories,
    hiddenCount,
    collapsedIds,
    toggleHidden,
    toggleCollapsed,
    onRename,
    onDelete,
    sensors,
    handleDragStart,
    handleDragEnd,
    activeCategory,
    isAdding,
    newName,
    newNameRef,
    setIsAdding,
    setNewName,
    handleAdd,
    handleAddKeyDown,
    showHidden,
    setShowHidden,
  } = useCategoryBoard();

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={visibleCategories.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-0.5">
          {visibleCategories.map((cat) => (
            <CategorySection
              key={cat.id}
              category={cat}
              collapsed={collapsedIds.includes(cat.id)}
              onToggleCollapsed={toggleCollapsed}
              onHide={toggleHidden}
              onRename={onRename}
              onDelete={onDelete}
              renderTasks={renderTasks}
            />
          ))}
        </div>
      </SortableContext>

      {visibleCategories.length === 0 && hiddenCount === 0 && (
        <EmptyCategories />
      )}

      <CategoryDragOverlay category={activeCategory} />

      <AddCategoryInput
        isAdding={isAdding}
        newName={newName}
        newNameRef={newNameRef}
        onNewNameChange={setNewName}
        onStartAdding={() => setIsAdding(true)}
        onAdd={() => void handleAdd()}
        onKeyDown={handleAddKeyDown}
      />

      {hiddenCount > 0 && (
        <HiddenCategoriesToggle
          hiddenCategories={hiddenCategories}
          hiddenCount={hiddenCount}
          showHidden={showHidden}
          onToggleShowHidden={() => setShowHidden((v) => !v)}
          onToggleCollapsed={toggleCollapsed}
          onHide={toggleHidden}
          onRename={onRename}
          onDelete={onDelete}
        />
      )}
    </DndContext>
  );
};
