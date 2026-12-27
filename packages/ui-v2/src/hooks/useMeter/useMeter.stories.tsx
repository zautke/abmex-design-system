import preview from '@abmex/storybook/preview';
import { Meter } from '../_harness/field';
import source from '../_harness/field.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useMeter',
  component: Meter,
  args: { label: 'Storage space', value: 25, minValue: 0, maxValue: 100 },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } } },
  render: (args) => <HookExample hook="useMeter"><Meter {...args} /></HookExample>,
  parameters: hookParameters(
    "`useMeter` gives a gauge the `meter` role with its minimum, maximum, current value and a formatted value text. [React Aria docs](https://react-aria.adobe.com/Meter/useMeter)",
    partSource(source, 'Meter'),
  ),
});

export const Example = meta.story({});
