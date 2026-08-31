import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useEffect, useRef, useState } from 'react';

const SAVE_DEBOUNCE_MS = 500;

export interface ReorderableItem {
  id: string;
  position: number;
}

export interface UseReorderOptions<T extends ReorderableItem> {
  /** Полный список (для оптимистичного апдейта стора). */
  items: T[];
  /** Сортированное подмножество, по которому идёт DnD. */
  sortedItems: T[];
  /** Оптимистично записать переупорядоченный список в стор. */
  setItems: (items: T[]) => void;
  /** Сохранить новую позицию одной записи (точечная синхронизация). */
  updatePosition: (id: string, position: number) => void;
}

export interface UseReorderResult<T extends ReorderableItem> {
  sensors: ReturnType<typeof useSensors>;
  activeId: string | null;
  activeItem: T | undefined;
  handleDragStart: (event: DragStartEvent) => void;
  handleDragEnd: (event: DragEndEvent) => void;
}

/**
 * DnD-переупорядочивание + батчевое дебаунс-сохранение позиций.
 *
 * Оптимистично обновляет стор (`setItems`) сразу, аpersist-записи
 * накапливает и отправляет одним батчем через `SAVE_DEBOUNCE_MS`.
 * На unmount форсирует flush, чтобы не терять несохранённые позиции.
 */
export const useReorder = <T extends ReorderableItem>({
  items,
  sortedItems,
  setItems,
  updatePosition,
}: UseReorderOptions<T>): UseReorderResult<T> => {
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSavesRef = useRef<Map<string, number>>(new Map());

  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const flushPendingSaves = () => {
    for (const [taskId, pos] of pendingSavesRef.current) {
      updatePosition(taskId, pos);
    }
    pendingSavesRef.current.clear();
  };

  // Flush pending position saves on unmount (не теряем последние драги).
  useEffect(
    () => () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      flushPendingSaves();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const schedulePositionSave = (posMap: Map<string, number>) => {
    for (const [id, pos] of posMap) {
      pendingSavesRef.current.set(id, pos);
    }
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      flushPendingSaves();
      saveTimerRef.current = null;
    }, SAVE_DEBOUNCE_MS);
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(String(active.id));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const oldIndex = sortedItems.findIndex((t) => t.id === String(active.id));
    const newIndex = sortedItems.findIndex((t) => t.id === String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(sortedItems, oldIndex, newIndex);
    const posMap = new Map(reordered.map((t, i) => [t.id, i]));

    const updatedItems = items.map((t) => {
      const newPos = posMap.get(t.id);
      return newPos !== undefined ? { ...t, position: newPos } : t;
    });
    setItems(updatedItems);

    schedulePositionSave(posMap);
  };

  const activeItem = activeId
    ? sortedItems.find((t) => t.id === activeId)
    : undefined;

  return { sensors, activeId, activeItem, handleDragStart, handleDragEnd };
};
