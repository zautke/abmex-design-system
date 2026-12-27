import preview from '@abmex/storybook/preview';
import { Keyboard } from './Keyboard';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Keyboard',
  component: Keyboard,
  args: { children: '⌘K', unstyled: false },
  argTypes: { children: { control: 'text' }, className: { control: false }, render: { control: false } },
});

export const Default = meta.story({});
