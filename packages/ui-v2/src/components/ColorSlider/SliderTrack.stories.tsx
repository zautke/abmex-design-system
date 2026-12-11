import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { ColorSliderTrack } from '../../contract/__tests__/parts/ColorSlider';
import { ColorSlider } from './ColorSlider';

// ColorSlider.Track renders only inside a ColorSlider and holds the ColorThumb.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSlider/SliderTrack',
  component: ColorSliderTrack,
  args: { onHoverStart: fn(), onHoverEnd: fn() },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <ColorSlider channel="hue" defaultValue="hsl(170, 70%, 50%)" className="max-w-80">
      <ColorSlider.Label>Hue</ColorSlider.Label>
      <ColorSlider.Output />
      <ColorSlider.Track {...args}><ColorThumb className="top-1/2" /></ColorSlider.Track>
    </ColorSlider>
  ),
});

export const Default = meta.story({});
