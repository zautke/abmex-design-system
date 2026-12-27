import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorChannelField } from '../_harness/color';
import source from '../_harness/color.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useColorChannelField',
  component: ColorChannelField,
  args: { defaultValue: 'hsb(219, 58%, 93%)', channel: 'hue', colorSpace: 'hsb', isDisabled: false, onChange: fn() },
  argTypes: { channel: { control: 'select', options: ['hue', 'saturation', 'brightness', 'alpha'] }, colorSpace: { control: 'inline-radio', options: ['hsb', 'hsl', 'rgb'] } },
  render: (args) => <HookExample hook="useColorChannelField"><ColorChannelField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useColorChannelField` builds a number field for one channel of a color, formatted and stepped in that channel's range. [React Aria docs](https://react-aria.adobe.com/ColorField/useColorField)",
    partSource(source, 'ColorChannelField'),
  ),
});

export const Example = meta.story({});
