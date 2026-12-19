import preview from '@abmex/storybook/preview';
import { CheckboxButton } from '../../contract/__tests__/parts/Checkbox';
import { Text } from '../Text/Text';
import { Checkbox } from './Checkbox';

// Checkbox.Button renders only inside a Checkbox.Field, which owns its state; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Checkbox/CheckboxButton',
  component: CheckboxButton,
  args: { children: 'Email me about replies' },
  argTypes: { children: { control: 'text' }, slotProps: { control: false }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Checkbox.Field>
      <Checkbox.Button {...args} />
      <Text slot="description" tone="muted" size="sm">One message a day at most.</Text>
    </Checkbox.Field>
  ),
});

export const Default = meta.story({});
