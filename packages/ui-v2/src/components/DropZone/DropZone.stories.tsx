import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Text } from '../Text/Text';
import { DropZone } from './DropZone';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/DropZone',
  component: DropZone,
  args: { isDisabled: false, unstyled: false, onDrop: fn() },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <DropZone {...args} className="max-w-80">
      <Text slot="label">Drop files here</Text>
      <Text tone="muted" size="sm">or paste them</Text>
    </DropZone>
  ),
});

export const Default = meta.story({});
