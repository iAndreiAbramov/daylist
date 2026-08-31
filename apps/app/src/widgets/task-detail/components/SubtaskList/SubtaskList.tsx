import type { ILocalTask } from '@/shared/db/localTypes';
import { DndContext, type DragEndEvent, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import clsx from 'clsx';
import { Plus } from 'lucide-react';
import React from 'react';
import { SubtaskItem } from '../SubtaskItem';

type DndSensors = NonNullable<
  React.ComponentProps<typeof DndContext>['sensors']
>;

export interface SubtaskListProps {
  subtasks: ILocalTask[];
  sensors: DndSensors;
  onDragEnd: (e: DragEndEvent) => void;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onTitleChange: (id: string, title: string) => void;
  // add-subtask field
  newSubtaskTitle: string;
  newSubtaskRef: React.RefObject<HTMLTextAreaElement | null>;
  onNewSubtaskTitleChange: (v: string) => void;
  onAddSubtask: () => void;
  onNewSubtaskKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export const SubtaskList: React.FC<SubtaskListProps> = ({
  subtasks,
  sensors,
  onDragEnd,
  onToggle,
  onDelete,
  onTitleChange,
  newSubtaskTitle,
  newSubtaskRef,
  onNewSubtaskTitleChange,
  onAddSubtask,
  onNewSubtaskKeyDown,
}) => {
  return (
    <section>
      <h2 className="text-muted-foreground mb-2 text-xs font-medium tracking-wider uppercase">
        Подзадачи
      </h2>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={subtasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-0.5">
            {subtasks.length === 0 && (
              <p className="text-muted-foreground px-2 py-2 text-sm">
                Нет подзадач
              </p>
            )}
            {subtasks.map((sub) => (
              <SubtaskItem
                key={sub.id}
                task={sub}
                onToggle={onToggle}
                onDelete={onDelete}
                onTitleChange={onTitleChange}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Add subtask */}
      <div className="mt-2 flex items-start gap-2 px-2 py-1">
        <Plus size={14} className="text-muted-foreground mt-1 shrink-0" />
        <textarea
          ref={newSubtaskRef}
          rows={1}
          value={newSubtaskTitle}
          onChange={(e) => onNewSubtaskTitleChange(e.target.value)}
          onBlur={onAddSubtask}
          onKeyDown={onNewSubtaskKeyDown}
          placeholder="Добавить подзадачу..."
          className={clsx(
            'flex-1 resize-none bg-transparent text-sm',
            'overflow-hidden leading-6 outline-none',
            'text-foreground placeholder:text-muted-foreground',
          )}
        />
      </div>
    </section>
  );
};
