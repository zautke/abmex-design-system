import preview from '@abmex/storybook/preview';
import { Icon } from './Icon';

const Star = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 1.5 10 6l4.5.5L11 9.5l1 4.5L8 11.5 4 14l1-4.5L1.5 6.5 6 6z" strokeLinejoin="round" /></svg>
);

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Icon',
  component: Icon,
  args: { size: 'md', label: '', unstyled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, label: { control: 'text' }, className: { control: false } },
  render: (args) => <Icon {...args} label={args.label || undefined}><Star /></Icon>,
});

export const Default = meta.story({});
export const Named = meta.story({ args: { label: 'Favourite' } });
