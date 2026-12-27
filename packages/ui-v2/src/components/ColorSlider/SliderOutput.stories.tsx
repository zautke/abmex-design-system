import preview from '@abmex/storybook/preview';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { ColorSliderOutput } from '../../contract/__tests__/parts/ColorSlider';
import { ColorSlider } from './ColorSlider';

// ColorSlider.Output renders only inside a ColorSlider and shows the channel's value.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSlider/SliderOutput',
  component: ColorSliderOutput,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <ColorSlider channel="hue" defaultValue="hsl(170, 70%, 50%)" className="max-w-80">
      <ColorSlider.Label>Hue</ColorSlider.Label>
      <ColorSlider.Output {...args} />
      <ColorSlider.Track><ColorThumb className="top-1/2" /></ColorSlider.Track>
    </ColorSlider>
  ),
});

export const Default = meta.story({});
