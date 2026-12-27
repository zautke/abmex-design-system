import preview from '@abmex/storybook/preview';
import { SliderThumb } from '../../contract/__tests__/parts/Slider';
import { Slider } from './Slider';

// Slider.Thumb renders inside a Slider.Track; drag it or use the arrow keys.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Slider/SliderThumb',
  component: SliderThumb,
  args: { 'aria-label': 'Volume', isDisabled: false, index: 0 },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false }, inputRef: { control: false } },
  render: (args) => (
    <Slider defaultValue={40} className="max-w-80">
      <Slider.Label>Volume</Slider.Label>
      <Slider.Output />
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb {...args} />
      </Slider.Track>
    </Slider>
  ),
});

export const Default = meta.story({});
