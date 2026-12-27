import preview from '@abmex/storybook/preview';
import { NumberFieldLabel } from '../../contract/__tests__/parts/NumberField';
import { NumberField } from './NumberField';

// NumberField.Label renders only inside a NumberField; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField/Label',
  component: NumberFieldLabel,
  args: { children: 'Seats' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <NumberField defaultValue={2} minValue={0} maxValue={10} className="max-w-48">
      <NumberField.Label {...args} />
      <NumberField.Group>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField>
  ),
});

export const Default = meta.story({});
