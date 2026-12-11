import preview from '@abmex/storybook/preview';
import { NumberFieldIncrement } from '../../contract/__tests__/parts/NumberField';
import { NumberField } from './NumberField';

// NumberField.Increment renders only inside a NumberField; it steps up and is disabled at the maximum.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField/Increment',
  component: NumberFieldIncrement,
  args: { children: '+', 'aria-label': 'More seats' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <NumberField defaultValue={2} minValue={0} maxValue={10} className="max-w-48">
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment {...args} />
      </NumberField.Group>
    </NumberField>
  ),
});

export const Default = meta.story({});
