import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorWheel } from '../_harness/color';
import source from '../_harness/color.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useColorWheel',
  component: ColorWheel,
  args: { defaultValue: 'hsb(219, 58%, 93%)', isDisabled: false, onChange: fn() },
  render: (args) => <HookExample hook="useColorWheel"><ColorWheel {...args} /></HookExample>,
  parameters: hookParameters(
    "`useColorWheel` builds a circular hue picker: the conic gradient track, a thumb that moves around it, and a visually hidden range input for keyboard and screen readers. [React Aria docs](https://react-aria.adobe.com/ColorWheel/useColorWheel)",
    partSource(source, 'ColorWheel'),
  ),
});

export const Example = meta.story({});
