import preview from '@abmex/storybook/preview';
import { Heading } from './Heading';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Heading',
  component: Heading,
  args: { children: 'Project settings', level: 3, size: 'md', unstyled: false },
  argTypes: {
    level: { control: 'inline-radio', options: [1, 2, 3, 4, 5, 6] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    children: { control: 'text' },
    className: { control: false },
    render: { control: false },
  },
});

export const Default = meta.story({});
export const LargeH1 = meta.story({ args: { level: 1, size: 'xl' } });
