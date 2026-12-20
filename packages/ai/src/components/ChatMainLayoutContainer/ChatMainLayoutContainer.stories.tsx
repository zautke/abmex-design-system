import preview from '@abmex/storybook/preview';
import { ChatMainLayoutContainer } from './ChatMainLayoutContainer';

// Fixed-region alias of LayoutContainer: data-layout-region="chat-main".
const meta = preview.meta({
  title: 'ABMEX/AI/Chat/ChatMainLayoutContainer',
  component: ChatMainLayoutContainer,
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
    <ChatMainLayoutContainer {...args} className="border border-border bg-surface p-3 text-fg">
      <div>data-layout-region="chat-main"</div>
    </ChatMainLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { direction: 'row', gap: 'md' } });
