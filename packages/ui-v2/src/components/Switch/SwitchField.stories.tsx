import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SwitchField } from '../../contract/__tests__/parts/Switch';
import { FieldError } from '../FieldError/FieldError';
import { Text } from '../Text/Text';
import { Switch } from './Switch';

// Switch.Field owns the state; it holds one Switch.Button, a description and a FieldError.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Switch/SwitchField',
  component: SwitchField,
  args: { defaultSelected: false, isDisabled: false, isReadOnly: false, isRequired: false, isInvalid: false, unstyled: false, onChange: fn() },
  argTypes: { isSelected: { control: false }, children: { control: false }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Switch.Field {...args}>
      <Switch.Button>Email me about replies</Switch.Button>
      <Text slot="description" tone="muted" size="sm">One message a day at most.</Text>
      <FieldError>Turn this on to continue.</FieldError>
    </Switch.Field>
  ),
});

export const Default = meta.story({});
export const Invalid = meta.story({ args: { isInvalid: true } });
export const Disabled = meta.story({ args: { isDisabled: true, defaultSelected: true } });
