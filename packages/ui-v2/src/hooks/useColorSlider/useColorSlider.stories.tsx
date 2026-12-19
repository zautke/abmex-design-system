import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorSlider } from '../_harness/color';
import source from '../_harness/color.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useColorSlider',
  component: ColorSlider,
  args: { defaultValue: 'hsb(219, 58%, 93%)', channel: 'hue', isDisabled: false, onChange: fn() },
  argTypes: { channel: { control: 'select', options: ['hue', 'saturation', 'brightness', 'alpha'] } },
  render: (args) => <HookExample hook="useColorSlider"><ColorSlider {...args} /></HookExample>,
  parameters: hookParameters(
    "`useColorSlider` builds a slider for one channel of a color: its gradient track, a draggable thumb on a visually hidden range input, label and output. [React Aria docs](https://react-aria.adobe.com/ColorSlider/useColorSlider)",
    partSource(source, 'ColorSlider'),
  ),
});

export const Example = meta.story({});
