import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import type { ReactNode } from 'react';
import { ConversationListItem, type ConversationSummary } from './ConversationListItem';

const conversation: ConversationSummary = { id: 'c1', title: 'Planning the example project' };

function List({ children }: { children: ReactNode }) {
  return <ul className="m-0 flex w-70 list-none flex-col gap-1 border border-border bg-surface p-2">{children}</ul>;
}

const meta = preview.meta({
  title: 'ABMEX/AI/Conversations/ConversationListItem',
  component: ConversationListItem,
  args: { conversation, isActive: false, onSelect: fn(), onDelete: fn(), onRename: fn() },
  argTypes: { isActive: { control: 'boolean' }, className: { control: false }, ref: { control: false } },
  render: (args) => (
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
  render: (args) => (
    <List>
      {[
        { id: 'l1', title: 'Weekly status draft' },
        { id: 'l2', title: 'Planning the example project' },
        { id: 'l3', title: 'Questions about model-a' },
      ].map((item) => (
        <ConversationListItem key={item.id} {...args} conversation={item} isActive={item.id === 'l2'} />
      ))}
    </List>
  ),
});
