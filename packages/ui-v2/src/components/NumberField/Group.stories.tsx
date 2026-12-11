import preview from '@abmex/storybook/preview';
import { NumberFieldGroup } from '../../contract/__tests__/parts/NumberField';
import { NumberField } from './NumberField';

// NumberField.Group renders only inside a NumberField and holds the steppers and the input.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField/Group',
  component: NumberFieldGroup,
  args: { isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <NumberField defaultValue={2} minValue={0} maxValue={10} className="max-w-48">
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group {...args}>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField>
  ),
});

export const Default = meta.story({});
