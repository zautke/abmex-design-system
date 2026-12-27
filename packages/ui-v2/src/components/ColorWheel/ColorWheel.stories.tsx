import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { ColorWheel } from './ColorWheel';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorWheel',
  component: ColorWheel,
  args: { outerRadius: 80, innerRadius: 56, defaultValue: 'hsl(30, 100%, 50%)', isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ColorWheel {...args}>
      <ColorWheel.Track />
      <ColorThumb />
    </ColorWheel>
  ),
});

export const Default = meta.story({});
