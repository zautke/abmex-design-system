import preview from '@abmex/storybook/preview';
import { ConversationEmptyState } from './ConversationEmptyState';

const meta = preview.meta({
  title: 'ABMEX/UI/Conversations/ConversationEmptyState',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Conversations/ConversationEmptyState in @abmex/ai' } },
  component: ConversationEmptyState,
  args: { filtered: false },
  argTypes: { filtered: { control: 'boolean' } },
  render: args => (
    <div style={{ width: '18rem', padding: 'calc(var(--spacing) * 2)', background: 'var(--surface)' }}>
      <ConversationEmptyState {...args} />
    </div>
  ),
});

export const Default = meta.story({});

/** A search excluded every conversation. */
export const Filtered = meta.story({ args: { filtered: true } });
