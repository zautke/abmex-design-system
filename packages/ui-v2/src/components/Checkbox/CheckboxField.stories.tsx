import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { CheckboxField } from '../../contract/__tests__/parts/Checkbox';
import { FieldError } from '../FieldError/FieldError';
import { Text } from '../Text/Text';
import { Checkbox } from './Checkbox';

// Checkbox.Field owns the state; it holds one Checkbox.Button, a description and a FieldError.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Checkbox/CheckboxField',
  component: CheckboxField,
  args: { defaultSelected: false, isIndeterminate: false, isDisabled: false, isReadOnly: false, isRequired: false, isInvalid: false, unstyled: false, onChange: fn() },
  argTypes: { isSelected: { control: false }, children: { control: false }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Checkbox.Field {...args}>
      <Checkbox.Button>Email me about replies</Checkbox.Button>
      <Text slot="description" tone="muted" size="sm">One message a day at most.</Text>
      <FieldError>Turn this on to continue.</FieldError>
    </Checkbox.Field>
  ),
});

export const Default = meta.story({});
export const Invalid = meta.story({ args: { isInvalid: true } });
export const Disabled = meta.story({ args: { isDisabled: true, defaultSelected: true } });
