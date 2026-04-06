import { AppRoute } from '@/shared/routing/AppRoute';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { TabBar } from './TabBar';

const noop = () => {};

const meta = {
  title: 'Layout/TabBar',
  component: TabBar,
  args: {
    authStatus: 'loggedOut',
    onLogin: noop,
    onLogout: noop,
  },
} satisfies Meta<typeof TabBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const router = (path: string): Story['decorators'] => [
  (Story) => (
    <MemoryRouter initialEntries={[path]}>
      <div className="relative h-screen w-[375px]">
        <Story />
      </div>
    </MemoryRouter>
  ),
];

export const TasksActive: Story = { decorators: router(AppRoute.Tasks()) };
export const NotesActive: Story = { decorators: router(AppRoute.Notes()) };
export const FinanceActive: Story = { decorators: router(AppRoute.Finance()) };

export const LoggedIn: Story = {
  args: { authStatus: 'loggedIn' },
  decorators: router(AppRoute.Tasks()),
};

export const LoggedOut: Story = {
  args: { authStatus: 'loggedOut' },
  decorators: router(AppRoute.Tasks()),
};
