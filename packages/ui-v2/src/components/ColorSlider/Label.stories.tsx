import preview from '@abmex/storybook/preview';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { ColorSliderLabel } from '../../contract/__tests__/parts/ColorSlider';
import { ColorSlider } from './ColorSlider';

// ColorSlider.Label renders only inside a ColorSlider; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSlider/Label',
  component: ColorSliderLabel,
  args: { children: 'Hue' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ColorSlider channel="hue" defaultValue="hsl(170, 70%, 50%)" className="max-w-80">
      <ColorSlider.Label {...args} />
      <ColorSlider.Output />
      <ColorSlider.Track><ColorThumb className="top-1/2" /></ColorSlider.Track>
    </ColorSlider>
  ),
});

export const Default = meta.story({});
