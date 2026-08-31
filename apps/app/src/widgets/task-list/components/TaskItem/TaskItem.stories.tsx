import type { ILocalTask } from '@/shared/db/localTypes';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Meta, StoryObj } from '@storybook/react';
import { TaskItem } from './TaskItem';

const mockTask = (overrides?: Partial<ILocalTask>): ILocalTask => ({
  id: 'task-1',
  title: 'Написать документацию',
  completed: false,
  categoryId: 'cat-1',
  parentId: null,
  position: 0,
  userId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  syncStatus: 'synced',
  ...overrides,
});

const DndWrapper: React.FC<{ children: React.ReactNode; ids: string[] }> = ({
  children,
  ids,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  return (
    <DndContext sensors={sensors}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
};

const meta: Meta<typeof TaskItem> = {
  title: 'Widgets/TaskItem',
  component: TaskItem,
  decorators: [
    (Story, ctx) => (
      <DndWrapper ids={[ctx.args.task?.id ?? 'task-1']}>
        <div className="border-border bg-background w-80 rounded-md border p-2">
          <Story />
        </div>
      </DndWrapper>
    ),
  ],
  args: {
    task: mockTask(),
    subtaskCount: 0,
    onOpen: () => {},
    onToggle: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof TaskItem>;

export const Default: Story = {};

export const Completed: Story = {
  args: {
    task: mockTask({ title: 'Завершённая задача', completed: true }),
  },
};

export const WithSubtasks: Story = {
  args: {
    subtaskCount: 3,
  },
};

export const CompletedWithSubtasks: Story = {
  args: {
    task: mockTask({ title: 'Завершённая задача', completed: true }),
    subtaskCount: 2,
  },
};
