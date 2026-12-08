import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TextArea } from './TextArea';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/TextArea',
  component: TextArea,
  args: { 'aria-label': 'Notes', placeholder: 'Write a note…', rows: 4, disabled: false, unstyled: false, onChange: fn() },
  argTypes: { className: { control: false }, style: { control: false } },
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
