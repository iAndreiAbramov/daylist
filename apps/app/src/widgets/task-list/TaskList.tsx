import { DndContext, DragOverlay, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import clsx from 'clsx';
import { GripVertical, Plus } from 'lucide-react';
import React from 'react';
import { TaskItem } from './components/TaskItem';
import { useTaskList } from './hooks/useTaskList';

export interface TaskListProps {
  categoryId: string;
}

export const TaskList: React.FC<TaskListProps> = ({ categoryId }) => {
  const {
    topLevelTasks,
    subtaskCountByParent,
    activeTask,
    sensors,
    handleDragStart,
    handleDragEnd,
    newTaskTitle,
    newTaskRef,
    setNewTaskTitle,
    handleAddTask,
    handleNewTaskKeyDown,
    handleOpen,
    handleToggle,
  } = useTaskList(categoryId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={topLevelTasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-0.5">
          {topLevelTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              subtaskCount={subtaskCountByParent.get(task.id) ?? 0}
              onOpen={handleOpen}
              onToggle={handleToggle}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeTask && (
          <div
            className={clsx(
              'flex items-center gap-2',
              'border-border bg-card rounded-md border px-2 py-1.5',
              'shadow-lg',
            )}
          >
            <GripVertical size={14} className="text-muted-foreground" />
            <span className="text-sm">{activeTask.title}</span>
          </div>
        )}
      </DragOverlay>

      {/* Add task input */}
      <div className="mt-2 flex items-start gap-2 px-2 py-1">
        <Plus size={14} className="text-muted-foreground mt-1 shrink-0" />
        <textarea
          ref={newTaskRef}
          rows={1}
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onBlur={() => void handleAddTask()}
          onKeyDown={handleNewTaskKeyDown}
          placeholder="Добавить задачу..."
          className={clsx(
            'flex-1 resize-none bg-transparent text-sm',
            'overflow-hidden leading-6 outline-none',
            'text-foreground placeholder:text-muted-foreground',
          )}
        />
      </div>
    </DndContext>
  );
};
