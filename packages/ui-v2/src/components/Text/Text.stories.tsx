import preview from '@abmex/storybook/preview';
import { Text } from './Text';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Text',
  component: Text,
  args: { children: 'The quick brown fox jumps over the lazy dog.', tone: 'inherit', size: 'inherit', as: 'span', unstyled: false },
  argTypes: {
    tone: { control: 'inline-radio', options: ['inherit', 'muted', 'strong'] },
    size: { control: 'inline-radio', options: ['inherit', 'sm', 'md', 'lg'] },
    as: { control: 'select', options: ['span', 'p', 'div', 'strong', 'em'] },
    children: { control: 'text' },
    className: { control: false },
    elementType: { control: false },
    render: { control: false },
  },
});

export const Default = meta.story({});
export const Muted = meta.story({ args: { tone: 'muted', size: 'sm' } });
export const AsParagraph = meta.story({ args: { as: 'p', size: 'lg' } });
