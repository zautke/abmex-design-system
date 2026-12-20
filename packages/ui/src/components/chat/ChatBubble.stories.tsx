import preview from '@abmex/storybook/preview';
import { ChatBubble } from './ChatBubble';
import { MarkdownRenderer } from './MarkdownRenderer';
import { StreamingRate } from './StreamingRate';

const listStyle = {
  listStyle: 'none',
  margin: 0,
  padding: 'calc(var(--spacing) * 4)',
  display: 'flex',
  flexDirection: 'column' as const,
  gap: 'calc(var(--spacing) * 2)',
  maxWidth: '40rem',
  background: 'var(--bg)',
};

const meta = preview.meta({
  title: 'ABMEX/UI/Chat/ChatBubble',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Chat/ChatBubble in @abmex/ai' } },
  component: ChatBubble,
  args: { role: 'assistant', children: 'The summary is ready. It covers the three open questions from the notes.' },
  argTypes: {
    role: { control: 'inline-radio', options: ['user', 'assistant'] },
    streaming: { control: 'boolean' },
    error: { control: 'text' },
  },
  decorators: [Story => <ul style={listStyle}><Story /></ul>],
});

export const Default = meta.story({});

export const User = meta.story({ args: { role: 'user', children: 'Summarise notes.md in three bullet points.' } });

export const Streaming = meta.story({
  args: {
    streaming: true,
    children: 'The notes describe a release plan with three',
    footer: <StreamingRate value={42.3} unit="tok/s" live />,
  },
});

export const StreamingEmpty = meta.story({ args: { streaming: true, children: undefined } });

export const EmptySettled = meta.story({ args: { children: undefined } });

export const WithError = meta.story({
  args: { children: 'The notes describe a release plan', error: 'Reply stopped early. Send the message again to retry.' },
});

export const WithFooter = meta.story({
  args: { footer: <StreamingRate value={38.7} unit="tok/s" /> },
});

export const Markdown = meta.story({
  args: {
    children: <MarkdownRenderer content={'Here is the plan:\n\n1. Read **notes.md**\n2. Draft the summary\n3. Check it against the notes\n\n```ts\nconst done = steps.every(step => step.checked);\n```'} />,
  },
});

export const LongUnbrokenText = meta.story({
  args: { role: 'user', children: `Check this path: ${'very-long-folder-name/'.repeat(12)}notes.md` },
});

export const Conversation = meta.story({
  render: () => (
    <>
      <ChatBubble role="user">What changed in notes.md since yesterday?</ChatBubble>
      <ChatBubble role="assistant" footer={<StreamingRate value={41.2} unit="tok/s" />}>Two sections were added: owners and dates.</ChatBubble>
      <ChatBubble role="user">List the owners.</ChatBubble>
      <ChatBubble role="assistant" streaming footer={<StreamingRate value={39.5} unit="tok/s" live />}>The owners are</ChatBubble>
    </>
  ),
});
