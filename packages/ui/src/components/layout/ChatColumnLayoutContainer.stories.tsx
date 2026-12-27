import preview from '@abmex/storybook/preview';
import { ChatColumnLayoutContainer } from './LayoutContainer';

// Fixed-region alias of LayoutContainer: region="chat-column".
const meta = preview.meta({
  title: 'ABMEX/UI/Chat/ChatColumnLayoutContainer',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Chat/ChatColumnLayoutContainer in @abmex/ai' } },
  component: ChatColumnLayoutContainer,
  args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  render: args => (
    <ChatColumnLayoutContainer {...args} style={{ padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' }}>
      <div>data-layout-region="chat-column"</div>
    </ChatColumnLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
