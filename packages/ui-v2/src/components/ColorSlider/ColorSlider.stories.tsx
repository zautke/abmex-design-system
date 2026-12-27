import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { ColorSlider } from './ColorSlider';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSlider',
  component: ColorSlider,
  args: { channel: 'hue', defaultValue: 'hsl(170, 70%, 50%)', orientation: 'horizontal', isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { channel: { control: 'select', options: ['hue', 'saturation', 'lightness', 'alpha'] }, orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ColorSlider {...args} className="max-w-80">
      <ColorSlider.Label>Hue</ColorSlider.Label>
      <ColorSlider.Output />
      <ColorSlider.Track><ColorThumb className="top-1/2" /></ColorSlider.Track>
    </ColorSlider>
  ),
});

export const Default = meta.story({});
export const Alpha = meta.story({ args: { channel: 'alpha' } });
