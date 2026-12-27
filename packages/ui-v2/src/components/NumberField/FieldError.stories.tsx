import preview from '@abmex/storybook/preview';
import { NumberFieldFieldError } from '../../contract/__tests__/parts/NumberField';
import { NumberField } from './NumberField';

// NumberField.FieldError renders only inside a NumberField, and only while it is invalid (here forced invalid).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField/FieldError',
  component: NumberFieldFieldError,
  args: { children: 'Book at least one seat.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <NumberField defaultValue={0} minValue={0} maxValue={10} isInvalid className="max-w-48">
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
      <NumberField.FieldError {...args} />
    </NumberField>
  ),
});

export const Default = meta.story({});
