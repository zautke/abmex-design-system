import preview from '@abmex/storybook/preview';
import { ConversationEmptyState } from './ConversationEmptyState';

const meta = preview.meta({
  title: 'ABMEX/AI/Conversations/ConversationEmptyState',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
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
