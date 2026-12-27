import preview from '@abmex/storybook/preview';
import { Header } from './Header';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Header',
  component: Header,
  args: { children: 'Recent files', unstyled: false },
  argTypes: { children: { control: 'text' }, className: { control: false }, render: { control: false } },
});

export const Default = meta.story({});
