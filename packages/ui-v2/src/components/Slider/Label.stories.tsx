import preview from '@abmex/storybook/preview';
import { SliderLabel } from '../../contract/__tests__/parts/Slider';
import { Slider } from './Slider';

// Slider.Label renders inside a Slider and names it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Slider/Label',
  component: SliderLabel,
  args: { children: 'Volume' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Slider defaultValue={40} className="max-w-80">
      <Slider.Label {...args} />
      <Slider.Output />
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider>
  ),
});

export const Default = meta.story({});
