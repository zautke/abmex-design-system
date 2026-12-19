import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorSwatch } from '../ColorSwatch/ColorSwatch';
import { ColorSwatchPicker } from './ColorSwatchPicker';

const colors = ['#2ed5b7', '#057361', '#e0b341', '#d1495b', '#5b6cd1', '#8a8f98'];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSwatchPicker',
  component: ColorSwatchPicker,
  args: { 'aria-label': 'Label color', defaultValue: colors[0], layout: 'grid', unstyled: false, onChange: fn() },
  argTypes: { layout: { control: 'inline-radio', options: ['grid', 'stack'] }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ColorSwatchPicker {...args}>
      {colors.map((c) => <ColorSwatchPicker.Item key={c} color={c}><ColorSwatch /></ColorSwatchPicker.Item>)}
    </ColorSwatchPicker>
  ),
});

export const Default = meta.story({});
