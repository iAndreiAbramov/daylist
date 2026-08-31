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
import { SubtaskItem } from './SubtaskItem';

const mockTask = (overrides?: Partial<ILocalTask>): ILocalTask => ({
  id: 'sub-1',
  title: 'Описать API',
  completed: false,
  categoryId: 'cat-1',
  parentId: 'task-1',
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

const meta: Meta<typeof SubtaskItem> = {
  title: 'Widgets/SubtaskItem',
  component: SubtaskItem,
  decorators: [
    (Story, ctx) => (
      <DndWrapper ids={[ctx.args.task?.id ?? 'sub-1']}>
        <div className="border-border bg-background w-80 rounded-md border p-2">
          <Story />
        </div>
      </DndWrapper>
    ),
  ],
  args: {
    task: mockTask(),
    onToggle: () => {},
    onDelete: () => {},
    onTitleChange: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof SubtaskItem>;

export const Default: Story = {};

export const Completed: Story = {
  args: {
    task: mockTask({ title: 'Завершённая подзадача', completed: true }),
  },
};

export const Multiline: Story = {
  args: {
    task: mockTask({
      title: 'Первая строка\nВторая строка\nТретья строка',
    }),
  },
};
