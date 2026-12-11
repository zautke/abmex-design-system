import preview from '@abmex/storybook/preview';
import { NumberFieldDecrement } from '../../contract/__tests__/parts/NumberField';
import { NumberField } from './NumberField';

// NumberField.Decrement renders only inside a NumberField; it steps down and is disabled at the minimum.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField/Decrement',
  component: NumberFieldDecrement,
  args: { children: '−', 'aria-label': 'Fewer seats' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <NumberField defaultValue={2} minValue={0} maxValue={10} className="max-w-48">
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement {...args} />
        <NumberField.Input />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField>
  ),
});

export const Default = meta.story({});
