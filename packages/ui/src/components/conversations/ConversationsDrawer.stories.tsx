import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '@heroui/react';
import { useEffect, useState } from 'react';
import type { Conversation } from '../../types/conversation';
import { ConversationsDrawer, type ConversationsDrawerProps } from './ConversationsDrawer';

const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);

const sample: Conversation[] = [
  { id: 'c1', title: 'Weekly status draft', updatedAt: NOW },
  { id: 'c2', title: 'Planning the example project', updatedAt: NOW - 3_600_000 },
  { id: 'c3', title: 'Questions about model-a', updatedAt: NOW - 7_200_000 },
  { id: 'c4', title: 'Release checklist', updatedAt: NOW - 86_400_000 },
  { id: 'c5', title: 'Notes from the design review', updatedAt: NOW - 172_800_000 },
];

// The drawer is absolutely positioned inside its shell, so the harness supplies a
// relative, clipped frame. It owns open state, the list, the search query (and
// filters by substring, as a consumer would), selection, delete and rename.
function Harness(props: ConversationsDrawerProps) {
  const { isOpen: initialOpen, conversations: initial, searchQuery: initialQuery, activeId: initialActive } = props;
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [list, setList] = useState(initial);
  const [query, setQuery] = useState(initialQuery);
  const [activeId, setActiveId] = useState(initialActive);

  useEffect(() => setIsOpen(initialOpen), [initialOpen]);
  useEffect(() => setList(initial), [initial]);
  useEffect(() => setQuery(initialQuery), [initialQuery]);

  const visible = list.filter(c => c.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div
      style={{
        position: 'relative',
        width: '24rem',
        height: '32rem',
        overflow: 'hidden',
        background: 'var(--bg)',
        border: '1px solid var(--border)',
        color: 'var(--fg)',
      }}
    >
      <div style={{ padding: 'calc(var(--spacing) * 4)' }}>
        <Button variant="secondary" size="sm" onPress={() => setIsOpen(true)}>
          Open conversations
        </Button>
      </div>
      <ConversationsDrawer
        {...props}
        isOpen={isOpen}
        onClose={() => {
          props.onClose();
          setIsOpen(false);
        }}
        conversations={visible}
        searchQuery={query}
        setSearchQuery={next => {
          props.setSearchQuery(next);
          setQuery(next);
        }}
        activeId={activeId}
        onSelect={id => {
          props.onSelect(id);
          setActiveId(id);
        }}
        onDeleteChat={id => {
          props.onDeleteChat(id);
          setList(items => items.filter(c => c.id !== id));
        }}
        onRenameChat={(id, title) => {
          props.onRenameChat?.(id, title);
          setList(items => items.map(c => (c.id === id ? { ...c, title } : c)));
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Conversations/ConversationsDrawer',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Conversations/ConversationsDrawer in @abmex/ai' } },
  component: ConversationsDrawer,
  args: {
    isOpen: true,
    conversations: sample,
    searchQuery: '',
    activeId: 'c2',
    closeOnSelect: false,
    onClose: fn(),
    setSearchQuery: fn(),
    onSelect: fn(),
    onNewChat: fn(),
    onDeleteChat: fn(),
    onRenameChat: fn(),
  },
  argTypes: {
    isOpen: { control: 'boolean' },
    closeOnSelect: { control: 'boolean' },
    searchQuery: { control: 'text' },
  },
  render: args => <Harness {...args} />,
});

export const Default = meta.story({});

/** Closed: the panel is off-screen and inert; the button reopens it. */
export const Closed = meta.story({ args: { isOpen: false } });

export const Empty = meta.story({ args: { conversations: [], activeId: null } });

/** A query that matches nothing shows the filtered empty state. */
export const NoMatches = meta.story({ args: { searchQuery: 'quarterly budget' } });

export const ManyConversations = meta.story({
  // Thirty generated conversations; the snippet shows the shape of one instead of printing all.
  parameters: { docs: { source: { code: `<ConversationsDrawer
  conversations={conversations} // 30 of { id, title, updatedAt }
  activeId="m0"
/>` } } },
  args: {
    conversations: Array.from({ length: 30 }, (_, i) => ({
      id: `m${i}`,
      title: i % 7 === 3 ? `Conversation ${i + 1} with a long title that is truncated in the drawer` : `Conversation ${i + 1}`,
      updatedAt: NOW - i * 3_600_000,
    })),
    activeId: 'm0',
  },
});

/** Selecting a conversation or starting a new one closes the drawer. */
export const CloseOnSelect = meta.story({ args: { closeOnSelect: true } });
