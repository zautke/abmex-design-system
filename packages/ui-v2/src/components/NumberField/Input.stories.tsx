import preview from '@abmex/storybook/preview';
import { NumberFieldInput } from '../../contract/__tests__/parts/NumberField';
import { NumberField } from './NumberField';

// NumberField.Input renders only inside a NumberField; arrow keys step the value.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField/Input',
  component: NumberFieldInput,
  args: { placeholder: '0' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <NumberField defaultValue={2} minValue={0} maxValue={10} className="max-w-48">
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input {...args} />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField>
  ),
});

export const Default = meta.story({});
