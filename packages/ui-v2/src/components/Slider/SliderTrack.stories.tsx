import preview from '@abmex/storybook/preview';
import { SliderTrack } from '../../contract/__tests__/parts/Slider';
import { Slider } from './Slider';

// Slider.Track renders inside a Slider and holds the Fill and Thumb.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Slider/SliderTrack',
  component: SliderTrack,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <Slider defaultValue={40} className="max-w-80">
      <Slider.Label>Volume</Slider.Label>
      <Slider.Output />
      <Slider.Track {...args}>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider>
  ),
});

export const Default = meta.story({});
