import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { NumberField } from './NumberField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/NumberField',
  component: NumberField,
  args: { defaultValue: 2, minValue: 0, maxValue: 10, step: 1, isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { isInvalid: { control: 'boolean' }, value: { control: false }, formatOptions: { control: 'object' }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <NumberField {...args} className="max-w-48">
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField>
  ),
});

export const Default = meta.story({});
/** RAC formats by locale and options. */
export const Currency = meta.story({ args: { defaultValue: 19.5, step: 0.5, maxValue: 1000, formatOptions: { style: 'currency', currency: 'EUR' } } });
