import preview from '@abmex/storybook/preview';
import { SwitchButton } from '../../contract/__tests__/parts/Switch';
import { Text } from '../Text/Text';
import { Switch } from './Switch';

// Switch.Button renders only inside a Switch.Field, which owns its state; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Switch/SwitchButton',
  component: SwitchButton,
  args: { children: 'Email me about replies' },
  argTypes: { children: { control: 'text' }, slotProps: { control: false }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Switch.Field>
      <Switch.Button {...args} />
      <Text slot="description" tone="muted" size="sm">One message a day at most.</Text>
    </Switch.Field>
  ),
});

export const Default = meta.story({});
