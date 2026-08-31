import { useCategoriesStore, useCategoryPrefsStore } from '@/entities/category';
import type { ILocalCategory } from '@/shared/db/localTypes';
import { useAutoResizeTextarea } from '@/shared/hooks/useAutoResizeTextarea';
import { useReorder } from '@/shared/hooks/useReorder';
import { useMemo, useState } from 'react';
import { CategoryTypeEnum } from '@daylist/common';

export interface UseCategoryBoardResult {
  visibleCategories: ILocalCategory[];
  hiddenCategories: ILocalCategory[];
  hiddenCount: number;
  collapsedIds: string[];
  toggleHidden: (id: string) => void;
  toggleCollapsed: (id: string) => void;
  onRename: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  sensors: ReturnType<typeof useReorder<ILocalCategory>>['sensors'];
  handleDragStart: ReturnType<
    typeof useReorder<ILocalCategory>
  >['handleDragStart'];
  handleDragEnd: ReturnType<typeof useReorder<ILocalCategory>>['handleDragEnd'];
  activeCategory: ILocalCategory | undefined;
  // add category
  isAdding: boolean;
  newName: string;
  newNameRef: ReturnType<typeof useAutoResizeTextarea<HTMLTextAreaElement>>;
  setIsAdding: (v: boolean) => void;
  setNewName: (v: string) => void;
  handleAdd: () => Promise<void>;
  handleAddKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  // hidden toggle
  showHidden: boolean;
  setShowHidden: (v: boolean | ((prev: boolean) => boolean)) => void;
}

export const useCategoryBoard = (): UseCategoryBoardResult => {
  const { categories, create, update, remove, setCategories } =
    useCategoriesStore();
  const hiddenIds = useCategoryPrefsStore((s) => s.hiddenIds);
  const collapsedIds = useCategoryPrefsStore((s) => s.collapsedIds);
  const toggleHidden = useCategoryPrefsStore((s) => s.toggleHidden);
  const toggleCollapsed = useCategoryPrefsStore((s) => s.toggleCollapsed);

  const [showHidden, setShowHidden] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const newNameRef = useAutoResizeTextarea<HTMLTextAreaElement>(newName);

  const taskCategories = useMemo(
    () =>
      categories
        .filter((c) => c.type === CategoryTypeEnum.Task)
        .sort((a, b) => a.position - b.position),
    [categories],
  );

  const visibleCategories = useMemo(
    () => taskCategories.filter((c) => !hiddenIds.includes(c.id)),
    [taskCategories, hiddenIds],
  );

  const hiddenCategories = useMemo(
    () => taskCategories.filter((c) => hiddenIds.includes(c.id)),
    [taskCategories, hiddenIds],
  );

  const hiddenCount = hiddenCategories.length;

  const {
    sensors,
    activeItem: activeCategory,
    handleDragStart,
    handleDragEnd,
  } = useReorder<ILocalCategory>({
    items: categories,
    sortedItems: visibleCategories,
    setItems: setCategories,
    updatePosition: (id, position) => void update(id, { position }),
  });

  const getMaxPosition = () =>
    taskCategories.reduce((max, c) => Math.max(max, c.position), -1);

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name) {
      setIsAdding(false);
      return;
    }
    setIsAdding(false);
    setNewName('');
    await create({
      name,
      type: CategoryTypeEnum.Task,
      position: getMaxPosition() + 1,
    });
  };

  const handleAddKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleAdd();
    }
    if (e.key === 'Escape') {
      setIsAdding(false);
      setNewName('');
    }
  };

  const onRename = (id: string, name: string) => update(id, { name });
  const onDelete = (id: string) => remove(id);

  return {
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
  };
};
