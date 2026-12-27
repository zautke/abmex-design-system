import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { RemoveButton } from './RemoveButton';

// Placement is the caller's className: here a bare button, in AttachmentStrip it sits on a tile's corner.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RemoveButton',
  component: RemoveButton,
  args: { label: 'Remove report.pdf', variant: 'ghost', size: 'sm', unstyled: false, isDisabled: false, onPress: fn() },
  argTypes: { variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost', 'danger'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, className: { control: false }, style: { control: false } },
});

export const Default = meta.story({});
export const Outline = meta.story({ args: { variant: 'outline' } });
