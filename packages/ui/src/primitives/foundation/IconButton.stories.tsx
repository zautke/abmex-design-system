import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { RotateCcw, Settings, Trash2 } from 'lucide-react';
import { IconButton } from './IconButton';

const meta = preview.meta({
  title: 'ABMEX/Components/IconButton',
  component: IconButton,
  args: { label: 'Reset', onAction: fn(), options: { size: 'md', variant: 'ghost' }, children: <RotateCcw /> },
  argTypes: { children: { control: false } },
});

export const Default = meta.story({});

export const Variants = meta.story({
  render: args => (
    <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)' }}>
      <IconButton label="Settings" onAction={args.onAction} options={{ variant: 'solid' }}><Settings /></IconButton>
      <IconButton label="Settings" onAction={args.onAction} options={{ variant: 'outline' }}><Settings /></IconButton>
      <IconButton label="Settings" onAction={args.onAction} options={{ variant: 'ghost' }}><Settings /></IconButton>
    </div>
  ),
});

export const Disabled = meta.story({ args: { label: 'Delete', disabled: true, children: <Trash2 /> } });
