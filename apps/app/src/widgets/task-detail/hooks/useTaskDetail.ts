import { useCategoriesStore } from '@/entities/category';
import { useTasksStore } from '@/entities/task';
import type { ILocalTask } from '@/shared/db/localTypes';
import { useAutoResizeTextarea } from '@/shared/hooks/useAutoResizeTextarea';
import { useReorder } from '@/shared/hooks/useReorder';
import React, { useMemo, useState } from 'react';
import { CategoryTypeEnum } from '@daylist/common';

export interface UseTaskDetailResult {
  task: ILocalTask | null;
  subtasks: ILocalTask[];
  taskCategories: { id: string; name: string }[];
  canMoveCategory: boolean;
  // title editing
  isEditingTitle: boolean;
  editTitle: string;
  titleRef: React.RefObject<HTMLTextAreaElement | null>;
  setEditTitle: (v: string) => void;
  startEditTitle: () => void;
  commitTitle: () => void;
  handleTitleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  // subtasks
  newSubtaskTitle: string;
  newSubtaskRef: React.RefObject<HTMLTextAreaElement | null>;
  setNewSubtaskTitle: (v: string) => void;
  handleAddSubtask: () => Promise<void>;
  handleNewSubtaskKeyDown: (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => void;
  handleToggle: (id: string, completed: boolean) => void;
  handleTitleChange: (id: string, title: string) => void;
  handleDeleteSubtask: (id: string) => void;
  subtaskSensors: ReturnType<typeof useReorder<ILocalTask>>['sensors'];
  handleSubtaskDragEnd: ReturnType<
    typeof useReorder<ILocalTask>
  >['handleDragEnd'];
  // category
  handleMoveCategory: (newCategoryId: string) => void;
  // delete
  confirmDelete: boolean;
  setConfirmDelete: (v: boolean) => void;
  handleDeleteTask: () => void;
}

export const useTaskDetail = (taskId: string): UseTaskDetailResult => {
  const { tasks, create, update, remove, setTasks } = useTasksStore();
  const { categories } = useCategoriesStore();

  const task = useMemo(
    () => tasks.find((t) => t.id === taskId) ?? null,
    [tasks, taskId],
  );

  const subtasks = useMemo(() => {
    if (!task) return [];
    return tasks
      .filter((t) => t.parentId === task.id)
      .sort((a, b) => a.position - b.position);
  }, [tasks, task]);

  const taskCategories = useMemo(
    () =>
      task
        ? categories
            .filter((c) => c.type === CategoryTypeEnum.Task)
            .map((c) => ({ id: c.id, name: c.name }))
        : [],
    [categories, task],
  );

  const canMoveCategory = taskCategories.length > 1;

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(task?.title ?? '');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const titleRef = useAutoResizeTextarea<HTMLTextAreaElement>(editTitle);
  const newSubtaskRef =
    useAutoResizeTextarea<HTMLTextAreaElement>(newSubtaskTitle);

  // Keep local edit state in sync if the task changes externally.
  React.useEffect(() => {
    if (task && !isEditingTitle) setEditTitle(task.title);
  }, [task?.title]); // eslint-disable-line react-hooks/exhaustive-deps

  const { sensors: subtaskSensors, handleDragEnd: handleSubtaskDragEnd } =
    useReorder<ILocalTask>({
      items: tasks,
      sortedItems: subtasks,
      setItems: setTasks,
      updatePosition: (id, position) => void update(id, { position }),
    });

  const commitTitle = () => {
    setIsEditingTitle(false);
    if (!task) return;
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== task.title) {
      void update(task.id, { title: trimmed });
    } else {
      setEditTitle(task.title);
    }
  };

  const startEditTitle = () => {
    if (!task) return;
    setEditTitle(task.title);
    setIsEditingTitle(true);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commitTitle();
    }
    if (e.key === 'Escape') {
      if (task) setEditTitle(task.title);
      setIsEditingTitle(false);
    }
  };

  const handleToggle = (id: string, completed: boolean) => {
    void update(id, { completed });
  };

  const handleTitleChange = (id: string, title: string) => {
    void update(id, { title });
  };

  const handleDeleteSubtask = (id: string) => {
    void remove(id);
  };

  const handleAddSubtask = async () => {
    if (!task) return;
    const title = newSubtaskTitle.trim();
    if (!title) return;
    setNewSubtaskTitle('');
    const maxPos = subtasks.reduce((max, t) => Math.max(max, t.position), -1);
    await create({
      title,
      categoryId: task.categoryId,
      parentId: task.id,
      completed: false,
      position: maxPos + 1,
    });
  };

  const handleNewSubtaskKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleAddSubtask();
    }
    if (e.key === 'Escape') {
      setNewSubtaskTitle('');
    }
  };

  const handleDeleteTask = () => {
    if (!task) return;
    for (const sub of subtasks) {
      void remove(sub.id);
    }
    void remove(task.id);
  };

  const handleMoveCategory = (newCategoryId: string) => {
    if (!task || task.parentId !== null) return;
    if (newCategoryId === task.categoryId) return;

    const newCatTopLevel = tasks.filter(
      (t) => t.categoryId === newCategoryId && !t.parentId,
    );
    const maxPos = newCatTopLevel.reduce(
      (max, t) => Math.max(max, t.position),
      -1,
    );

    void update(task.id, { categoryId: newCategoryId, position: maxPos + 1 });
    // Subtasks follow their parent into the new category.
    for (const sub of subtasks) {
      void update(sub.id, { categoryId: newCategoryId });
    }
  };

  return {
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
  };
};
