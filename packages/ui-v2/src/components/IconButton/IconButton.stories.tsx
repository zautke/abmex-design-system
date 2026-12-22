import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { IconButton } from './IconButton';

const Close = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" /></svg>;

const meta = preview.meta({
  title: 'ABMEX/UI-v2/IconButton',
  component: IconButton,
  args: { label: 'Close', icon: <Close />, variant: 'ghost', size: 'md', isDisabled: false, unstyled: false, onPress: fn() },
  argTypes: { variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost', 'danger'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, icon: { control: false }, className: { control: false }, style: { control: false } },
});

export const Default = meta.story({});
export const Outline = meta.story({ args: { variant: 'outline' } });
