import preview from '@abmex/storybook/preview';
import { SliderFill } from '../../contract/__tests__/parts/Slider';
import { Slider } from './Slider';

// Slider.Fill renders inside a Slider.Track and spans the value.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Slider/SliderFill',
  component: SliderFill,
  args: { offset: 0 },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false }, offset: { control: { type: 'range', min: 0, max: 100 } } },
  render: (args) => (
    <Slider defaultValue={40} className="max-w-80">
      <Slider.Label>Volume</Slider.Label>
      <Slider.Output />
      <Slider.Track>
        <Slider.Fill {...args} />
        <Slider.Thumb />
      </Slider.Track>
    </Slider>
  ),
});

export const Default = meta.story({});
