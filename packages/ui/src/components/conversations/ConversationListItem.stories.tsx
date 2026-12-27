import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import type { ReactNode } from 'react';
import type { Conversation } from '../../types/conversation';
import { ConversationListItem } from './ConversationListItem';

const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);

const conversation: Conversation = { id: 'c1', title: 'Planning the example project', updatedAt: NOW };

function List({ children }: { children: ReactNode }) {
  return (
    <ul
      style={{
        width: '17.5rem',
        margin: 0,
        padding: 'calc(var(--spacing) * 2)',
        listStyle: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 'calc(var(--spacing) * 1)',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
      }}
    >
      {children}
    </ul>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Conversations/ConversationListItem',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Conversations/ConversationListItem in @abmex/ai' } },
  component: ConversationListItem,
  args: { conversation, isActive: false, onSelect: fn(), onDelete: fn(), onRename: fn() },
  argTypes: { isActive: { control: 'boolean' } },
  render: args => (
    <List>
      <ConversationListItem {...args} />
    </List>
  ),
});

/** Hover the row to reveal the options menu (Rename, Delete). */
export const Default = meta.story({});

export const Active = meta.story({ args: { isActive: true } });

export const LongTitle = meta.story({
  args: {
    conversation: {
      id: 'c2',
      title: 'A very long conversation title that does not fit in the drawer and is truncated with an ellipsis',
      updatedAt: NOW,
    },
  },
});

/** Without `onRename` the menu offers Delete only. */
export const WithoutRename = meta.story({
  render: ({ onRename: _onRename, ...args }) => (
    <List>
      <ConversationListItem {...args} />
    </List>
  ),
});

export const InAList = meta.story({
  render: args => (
    <List>
      {[
        { id: 'l1', title: 'Weekly status draft', updatedAt: NOW },
        { id: 'l2', title: 'Planning the example project', updatedAt: NOW - 3_600_000 },
        { id: 'l3', title: 'Questions about model-a', updatedAt: NOW - 86_400_000 },
      ].map(item => (
        <ConversationListItem key={item.id} {...args} conversation={item} isActive={item.id === 'l2'} />
      ))}
    </List>
  ),
});
