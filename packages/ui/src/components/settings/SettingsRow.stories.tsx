import { Button } from '@heroui/react';
import { Trash2 } from 'lucide-react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { StatusDot } from '../../primitives/StatusDot';
import { SettingsRow } from './SettingsLayout';

const onRemove = fn();

const meta = preview.meta({
  title: 'ABMEX/Components/SettingsRow',
  component: SettingsRow,
  args: {
    children: (
      <>
        <StatusDot tone="success" label="server-a: ready" />
        <span>server-a</span>
      </>
    ),
    trailing: <span>3 tools</span>,
  },
  argTypes: { children: { control: false }, trailing: { control: false } },
  render: args => (
    <div style={{ width: '24rem', color: 'var(--fg)', border: '1px solid var(--border)' }}>
      <SettingsRow {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const WithoutTrailing = meta.story({ args: { trailing: undefined } });

export const WithAction = meta.story({
  args: {
    children: <span style={{ fontFamily: 'var(--font-mono)' }}>EXAMPLE_API_KEY</span>,
    trailing: (
      <Button isIconOnly size="sm" variant="ghost" aria-label="Remove EXAMPLE_API_KEY" onPress={onRemove}>
        <Trash2 size={12} />
      </Button>
    ),
  },
});

export const LongContent = meta.story({
  args: {
    children: (
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        a-row-label-long-enough-to-truncate-before-it-reaches-the-trailing-metadata
      </span>
    ),
    trailing: <span>Updated 2 min ago</span>,
  },
});
