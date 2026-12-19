import preview from '@abmex/storybook/preview';
import { Label } from './Label';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Label',
  component: Label,
  args: { children: 'Email address', unstyled: false },
  argTypes: { children: { control: 'text' }, className: { control: false }, render: { control: false } },
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
