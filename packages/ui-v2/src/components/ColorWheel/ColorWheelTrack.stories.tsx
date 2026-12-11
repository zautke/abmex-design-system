import preview from '@abmex/storybook/preview';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { ColorWheelTrack } from '../../contract/__tests__/parts/ColorWheel';
import { ColorWheel } from './ColorWheel';

// ColorWheel.Track renders only inside a ColorWheel: the hue ring the ColorThumb moves on.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorWheel/ColorWheelTrack',
  component: ColorWheelTrack,
  args: {},
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ColorWheel outerRadius={80} innerRadius={56} defaultValue="hsl(30, 100%, 50%)">
      <ColorWheel.Track {...args} />
      <ColorThumb />
    </ColorWheel>
  ),
});

export const Default = meta.story({});
