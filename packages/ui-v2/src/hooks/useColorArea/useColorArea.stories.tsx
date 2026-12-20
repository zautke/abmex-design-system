import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorArea } from '../_harness/color';
import source from '../_harness/color.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useColorArea',
  component: ColorArea,
  args: { defaultValue: 'hsb(219, 58%, 93%)', xChannel: 'saturation', yChannel: 'brightness', isDisabled: false, onChange: fn(), onChangeEnd: fn() },
  argTypes: { xChannel: { control: 'select', options: ['saturation', 'brightness', 'hue'] }, yChannel: { control: 'select', options: ['brightness', 'saturation', 'hue'] } },
  render: (args) => <HookExample hook="useColorArea"><ColorArea {...args} /></HookExample>,
  parameters: hookParameters(
    "`useColorArea` builds a two-dimensional picker for two channels of a color: dragging, two visually hidden range inputs for keyboard and screen readers, and the gradient background. [React Aria docs](https://react-aria.adobe.com/ColorArea/useColorArea)",
    partSource(source, 'ColorArea'),
  ),
});

export const Example = meta.story({});
