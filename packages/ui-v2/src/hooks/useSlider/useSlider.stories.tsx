import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Slider } from '../_harness/field';
import source from '../_harness/field.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSlider',
  component: Slider,
  args: { label: 'Opacity', defaultValue: 30, minValue: 0, maxValue: 100, step: 1, orientation: 'horizontal', isDisabled: false, onChange: fn() },
  argTypes: { orientation: { control: false } },
  render: (args) => <HookExample hook="useSlider"><Slider {...args} /></HookExample>,
  parameters: hookParameters(
    "`useSlider` builds the group, label, output and track of a slider; pressing the track moves the nearest thumb. The values live in `useSliderState`. [React Aria docs](https://react-aria.adobe.com/Slider/useSlider)",
    partSource(source, 'Slider'),
  ),
});

export const Example = meta.story({});
