import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { NumberField } from '../_harness/field';
import source from '../_harness/field.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useNumberField',
  component: NumberField,
  args: { label: 'Width', defaultValue: 1024, minValue: 0, step: 1, isDisabled: false, isWheelDisabled: false, onChange: fn() },
  render: (args) => <HookExample hook="useNumberField"><NumberField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useNumberField` builds a locale-aware number input: parsing and formatting, arrow keys, Page Up and Down, the wheel, and the props for increment and decrement buttons. [React Aria docs](https://react-aria.adobe.com/NumberField/useNumberField)",
    partSource(source, 'NumberField'),
  ),
});

export const Example = meta.story({});
