import preview from '@abmex/storybook/preview';
import { ChatColumnLayoutContainer } from './ChatColumnLayoutContainer';

// Fixed-region alias of LayoutContainer: data-layout-region="chat-column".
const meta = preview.meta({
  title: 'ABMEX/AI/Chat/ChatColumnLayoutContainer',
  component: ChatColumnLayoutContainer,
  args: { display: 'flex', direction: 'column', gap: 'sm' },
  argTypes: {
    display: { control: 'inline-radio', options: ['block', 'flex', 'grid'] },
    direction: { control: 'inline-radio', options: ['row', 'column'] },
    gap: { control: 'select', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    contain: { control: 'text' },
    className: { control: 'text' },
    ref: { control: false },
  },
  render: args => (
    <ChatColumnLayoutContainer {...args} className="border border-border bg-surface p-3 text-fg">
      <div>data-layout-region="chat-column"</div>
    </ChatColumnLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { direction: 'row', gap: 'md' } });
