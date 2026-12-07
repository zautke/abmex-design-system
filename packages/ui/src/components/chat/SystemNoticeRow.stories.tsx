import preview from '@abmex/storybook/preview';
import { ChatBubble } from './ChatBubble';
import { SystemNoticeRow } from './SystemNoticeRow';

const listStyle = { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' as const, gap: 'calc(var(--spacing) * 2)', maxWidth: '40rem' };

const meta = preview.meta({
  title: 'ABMEX/Components/SystemNoticeRow',
  component: SystemNoticeRow,
  args: { children: 'Generation stopped' },
  argTypes: { children: { control: 'text' } },
  decorators: [Story => <ul style={listStyle}><Story /></ul>],
});

export const Default = meta.story({});

export const Truncated = meta.story({ args: { children: 'Earlier messages were left out to fit the context window' } });

export const InConversation = meta.story({
  render: () => (
    <>
      <ChatBubble role="user">Write a long summary.</ChatBubble>
      <ChatBubble role="assistant">The summary starts with</ChatBubble>
      <SystemNoticeRow>Generation stopped</SystemNoticeRow>
      <ChatBubble role="user">Continue.</ChatBubble>
    </>
  ),
});
