import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { ColorArea } from './ColorArea';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorArea',
  component: ColorArea,
  args: { 'aria-label': 'Saturation and brightness', defaultValue: 'hsb(200, 60%, 70%)', isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ColorArea {...args}>
      <ColorThumb />
    </ColorArea>
  ),
});

export const Default = meta.story({});
