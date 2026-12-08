import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Input } from './Input';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Input',
  component: Input,
  args: { 'aria-label': 'Search', placeholder: 'Search…', disabled: false, unstyled: false, onChange: fn() },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { disabled: true } });
export const Unstyled = meta.story({ args: { unstyled: true } });
