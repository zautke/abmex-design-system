import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Slider } from '../_harness/field';
import source from '../_harness/field.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSliderThumb',
  component: Slider,
  args: { label: 'Price range', defaultValue: [20, 80], minValue: 0, maxValue: 100, step: 1, thumbLabels: ['Minimum', 'Maximum'], isDisabled: false, onChange: fn() },
  argTypes: { orientation: { control: false } },
  render: (args) => <HookExample hook="useSliderThumb"><Slider {...args} /></HookExample>,
  parameters: hookParameters(
    "`useSliderThumb` builds one draggable thumb of a slider on a visually hidden `<input type=\"range\">`, with keyboard steps and dragging; a slider with two values gets two thumbs. [React Aria docs](https://react-aria.adobe.com/Slider/useSlider)",
    partSource(source, 'SliderThumb'),
  ),
});

export const Example = meta.story({});
