import { useCategoriesStore } from '@/entities/category';
import { useTasksStore } from '@/entities/task';
import type { ILocalCategory, ILocalTask } from '@/shared/db/localTypes';
import type { Meta, StoryObj } from '@storybook/react';
import { useEffect } from 'react';
import { CategoryTypeEnum } from '@daylist/common';
import { TaskList } from './TaskList';

const CATEGORY_ID = 'story-cat-1';

const mockCategories: ILocalCategory[] = [
  {
    id: CATEGORY_ID,
    name: 'Работа',
    type: CategoryTypeEnum.Task,
    position: 0,
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    syncStatus: 'synced',
  },
];

const mockTasks: ILocalTask[] = [
  {
    id: 'task-1',
    title: 'Написать спецификацию',
    completed: false,
    categoryId: CATEGORY_ID,
    parentId: null,
    position: 0,
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    syncStatus: 'synced',
  },
  {
    id: 'task-1-sub-1',
    title: 'Описать API',
    completed: true,
    categoryId: CATEGORY_ID,
    parentId: 'task-1',
    position: 0,
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    syncStatus: 'synced',
  },
  {
    id: 'task-1-sub-2',
    title: 'Описать схему БД',
    completed: false,
    categoryId: CATEGORY_ID,
    parentId: 'task-1',
    position: 1,
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    syncStatus: 'synced',
  },
  {
    id: 'task-2',
    title: 'Провести код-ревью',
    completed: false,
    categoryId: CATEGORY_ID,
    parentId: null,
    position: 1,
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    syncStatus: 'synced',
  },
  {
    id: 'task-3',
    title: 'Обновить зависимости',
    completed: true,
    categoryId: CATEGORY_ID,
    parentId: null,
    position: 2,
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    syncStatus: 'synced',
  },
];

const StoreInitializer: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  useEffect(() => {
    useCategoriesStore.getState().setCategories(mockCategories);
    useTasksStore.getState().setTasks(mockTasks);
    return () => {
      useTasksStore.getState().reset();
      useCategoriesStore.getState().reset();
    };
  }, []);
  return <>{children}</>;
};

const meta: Meta<typeof TaskList> = {
  title: 'Widgets/TaskList',
  component: TaskList,
  decorators: [
    (Story) => (
      <StoreInitializer>
        <div className="border-border bg-background w-[480px] rounded-md border p-4">
          <Story />
        </div>
      </StoreInitializer>
    ),
  ],
  args: {
    categoryId: CATEGORY_ID,
  },
};

export default meta;
type Story = StoryObj<typeof TaskList>;

export const Default: Story = {};

export const Empty: Story = {
  decorators: [
    (Story) => (
      <StoreInitializer>
        <div className="border-border bg-background w-[480px] rounded-md border p-4">
          <Story />
        </div>
      </StoreInitializer>
    ),
  ],
  args: {
    categoryId: 'empty-category',
  },
};
