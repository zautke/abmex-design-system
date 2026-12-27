import preview from '@abmex/storybook/preview';
import { ColorSwatch } from './ColorSwatch';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSwatch',
  component: ColorSwatch,
  args: { color: '#2ed5b7', unstyled: false },
  argTypes: { color: { control: 'color' }, className: { control: false }, style: { control: false } },
});

export const Default = meta.story({});
export const Transparent = meta.story({ args: { color: 'rgba(46, 213, 183, 0.4)' } });
