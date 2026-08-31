import type { ILocalTask } from '@/shared/db/localTypes';
import type { DragEndEvent } from '@dnd-kit/core';
import type { DndContext } from '@dnd-kit/core';
import React from 'react';
import { CategorySelect } from './components/CategorySelect';
import { DeleteTaskButton } from './components/DeleteTaskButton';
import { SubtaskList } from './components/SubtaskList';
import { TaskDetailHeader } from './components/TaskDetailHeader';
import { useTaskDetail } from './hooks/useTaskDetail';

type DndSensors = NonNullable<
  React.ComponentProps<typeof DndContext>['sensors']
>;

export interface TaskDetailProps {
  taskId: string;
}

export const TaskDetail: React.FC<TaskDetailProps> = ({ taskId }) => {
  const {
    task,
    subtasks,
    taskCategories,
    canMoveCategory,
    isEditingTitle,
    editTitle,
    titleRef,
    setEditTitle,
    startEditTitle,
    commitTitle,
    handleTitleKeyDown,
    newSubtaskTitle,
    newSubtaskRef,
    setNewSubtaskTitle,
    handleAddSubtask,
    handleNewSubtaskKeyDown,
    handleToggle,
    handleTitleChange,
    handleDeleteSubtask,
    subtaskSensors,
    handleSubtaskDragEnd,
    handleMoveCategory,
    confirmDelete,
    setConfirmDelete,
    handleDeleteTask,
  } = useTaskDetail(taskId);

  return (
    <React.Fragment>
      {task && (
        <TaskDetailContent
          task={task}
          subtasks={subtasks}
          taskCategories={taskCategories}
          canMoveCategory={canMoveCategory}
          isEditingTitle={isEditingTitle}
          editTitle={editTitle}
          titleRef={titleRef}
          onEditTitleChange={setEditTitle}
          onStartEditTitle={startEditTitle}
          onCommitTitle={commitTitle}
          onTitleKeyDown={handleTitleKeyDown}
          newSubtaskTitle={newSubtaskTitle}
          newSubtaskRef={newSubtaskRef}
          onNewSubtaskTitleChange={setNewSubtaskTitle}
          onAddSubtask={() => void handleAddSubtask()}
          onNewSubtaskKeyDown={handleNewSubtaskKeyDown}
          onToggle={handleToggle}
          onDeleteSubtask={handleDeleteSubtask}
          onTitleChange={handleTitleChange}
          subtaskSensors={subtaskSensors}
          onSubtaskDragEnd={handleSubtaskDragEnd}
          onMoveCategory={handleMoveCategory}
          confirmDelete={confirmDelete}
          onConfirmDelete={handleDeleteTask}
          onCancelDelete={() => setConfirmDelete(false)}
          onRequestConfirmDelete={() => setConfirmDelete(true)}
        />
      )}
    </React.Fragment>
  );
};

interface TaskDetailContentProps {
  task: ILocalTask;
  subtasks: ILocalTask[];
  taskCategories: { id: string; name: string }[];
  canMoveCategory: boolean;
  isEditingTitle: boolean;
  editTitle: string;
  titleRef: React.RefObject<HTMLTextAreaElement | null>;
  onEditTitleChange: (v: string) => void;
  onStartEditTitle: () => void;
  onCommitTitle: () => void;
  onTitleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  newSubtaskTitle: string;
  newSubtaskRef: React.RefObject<HTMLTextAreaElement | null>;
  onNewSubtaskTitleChange: (v: string) => void;
  onAddSubtask: () => void;
  onNewSubtaskKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onToggle: (id: string, completed: boolean) => void;
  onDeleteSubtask: (id: string) => void;
  onTitleChange: (id: string, title: string) => void;
  subtaskSensors: DndSensors;
  onSubtaskDragEnd: (e: DragEndEvent) => void;
  onMoveCategory: (newCategoryId: string) => void;
  confirmDelete: boolean;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onRequestConfirmDelete: () => void;
}

const TaskDetailContent: React.FC<TaskDetailContentProps> = ({
  task,
  subtasks,
  taskCategories,
  canMoveCategory,
  isEditingTitle,
  editTitle,
  titleRef,
  onEditTitleChange,
  onStartEditTitle,
  onCommitTitle,
  onTitleKeyDown,
  newSubtaskTitle,
  newSubtaskRef,
  onNewSubtaskTitleChange,
  onAddSubtask,
  onNewSubtaskKeyDown,
  onToggle,
  onDeleteSubtask,
  onTitleChange,
  subtaskSensors,
  onSubtaskDragEnd,
  onMoveCategory,
  confirmDelete,
  onConfirmDelete,
  onCancelDelete,
  onRequestConfirmDelete,
}) => {
  return (
    <div className="flex flex-col gap-6">
      <TaskDetailHeader
        completed={task.completed}
        title={task.title}
        isEditing={isEditingTitle}
        editTitle={editTitle}
        titleRef={titleRef}
        onToggle={(completed) => onToggle(task.id, completed)}
        onEditTitleChange={onEditTitleChange}
        onStartEdit={onStartEditTitle}
        onCommitTitle={onCommitTitle}
        onKeyDown={onTitleKeyDown}
      />

      <SubtaskList
        subtasks={subtasks}
        sensors={subtaskSensors}
        onDragEnd={onSubtaskDragEnd}
        onToggle={onToggle}
        onDelete={onDeleteSubtask}
        onTitleChange={onTitleChange}
        newSubtaskTitle={newSubtaskTitle}
        newSubtaskRef={newSubtaskRef}
        onNewSubtaskTitleChange={onNewSubtaskTitleChange}
        onAddSubtask={onAddSubtask}
        onNewSubtaskKeyDown={onNewSubtaskKeyDown}
      />

      <CategorySelect
        categoryId={task.categoryId}
        categories={taskCategories}
        canMove={canMoveCategory}
        categoryName={
          taskCategories.find((c) => c.id === task.categoryId)?.name
        }
        onMove={onMoveCategory}
      />

      <DeleteTaskButton
        confirmDelete={confirmDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
        onRequestConfirm={onRequestConfirmDelete}
      />
    </div>
  );
};
