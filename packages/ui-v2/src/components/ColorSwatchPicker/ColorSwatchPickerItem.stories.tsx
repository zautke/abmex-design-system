import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorSwatch } from '../ColorSwatch/ColorSwatch';
import { ColorSwatchPickerItem } from '../../contract/__tests__/parts/ColorSwatchPicker';
import { ColorSwatchPicker } from './ColorSwatchPicker';

// ColorSwatchPicker.Item renders only inside a ColorSwatchPicker; the controls drive the first swatch.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSwatchPicker/ColorSwatchPickerItem',
  component: ColorSwatchPickerItem,
  args: { color: '#2ed5b7', isDisabled: false, onPress: fn() },
  argTypes: { className: { control: false }, style: { control: false }, color: { control: 'color' }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <ColorSwatchPicker aria-label="Label color" defaultValue="#057361">
      <ColorSwatchPicker.Item {...args}><ColorSwatch /></ColorSwatchPicker.Item>
      {['#057361', '#e0b341', '#d1495b'].map((c) => <ColorSwatchPicker.Item key={c} color={c}><ColorSwatch /></ColorSwatchPicker.Item>)}
    </ColorSwatchPicker>
  ),
});

export const Default = meta.story({});
