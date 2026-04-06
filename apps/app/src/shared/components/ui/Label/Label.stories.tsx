import type { Meta, StoryObj } from '@storybook/react';
import { Input } from '../Input/Input';
import { Label } from './Label';

const meta = {
  title: 'UI/Label',
  component: Label,
  args: {
    children: 'Label text',
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithInput: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="email">Email</Label>
      <Input id="email" type="email" placeholder="email@example.com" />
    </div>
  ),
};
