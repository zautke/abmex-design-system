import preview from '@abmex/storybook/preview';
import { NumberFieldDescription } from '../../contract/__tests__/parts/NumberField';
import { NumberField } from './NumberField';

// NumberField.Description renders only inside a NumberField, which describes the input by it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField/Description',
  component: NumberFieldDescription,
  args: { children: 'Up to ten seats per booking.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <NumberField defaultValue={2} minValue={0} maxValue={10} className="max-w-48">
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
      <NumberField.Description {...args} />
    </NumberField>
  ),
});

export const Default = meta.story({});
