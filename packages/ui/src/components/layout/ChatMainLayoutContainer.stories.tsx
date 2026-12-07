import preview from '@abmex/storybook/preview';
import { ChatMainLayoutContainer } from './LayoutContainer';

// Fixed-region alias of LayoutContainer: region="chat-main".
const meta = preview.meta({
  title: 'ABMEX/Components/ChatMainLayoutContainer',
  component: ChatMainLayoutContainer,
  args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  render: args => (
    <ChatMainLayoutContainer {...args} style={{ padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' }}>
      <div>data-layout-region="chat-main"</div>
    </ChatMainLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
