import preview from '@abmex/storybook/preview';
import { SliderOutput } from '../../contract/__tests__/parts/Slider';
import { Slider } from './Slider';

// Slider.Output renders inside a Slider and shows its formatted value.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Slider/SliderOutput',
  component: SliderOutput,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <Slider defaultValue={40} className="max-w-80">
      <Slider.Label>Volume</Slider.Label>
      <Slider.Output {...args} />
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider>
  ),
});

export const Default = meta.story({});
