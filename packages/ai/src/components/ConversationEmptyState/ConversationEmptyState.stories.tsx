import preview from '@abmex/storybook/preview';
import { ConversationEmptyState } from './ConversationEmptyState';

const meta = preview.meta({
  title: 'ABMEX/AI/Conversations/ConversationEmptyState',
  component: ConversationEmptyState,
  args: { filtered: false },
  argTypes: { filtered: { control: 'boolean' }, className: { control: false }, ref: { control: false } },
  render: (args) => (
    <div className="w-72 bg-surface p-2">
      <ConversationEmptyState {...args} />
    </div>
  ),
});

export const Default = meta.story({});

/** A search excluded every conversation. */
export const Filtered = meta.story({ args: { filtered: true } });
