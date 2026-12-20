import preview from '@abmex/storybook/preview';
import { ProgressBar } from '../_harness/field';
import source from '../_harness/field.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useProgressBar',
  component: ProgressBar,
  args: { label: 'Loading…', value: 30, minValue: 0, maxValue: 100, isIndeterminate: false },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } } },
  render: (args) => <HookExample hook="useProgressBar"><ProgressBar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useProgressBar` gives a progress indicator the `progressbar` role with its value, range and formatted value text, or no value when it is indeterminate. [React Aria docs](https://react-aria.adobe.com/ProgressBar/useProgressBar)",
    partSource(source, 'ProgressBar'),
  ),
});

export const Example = meta.story({});
