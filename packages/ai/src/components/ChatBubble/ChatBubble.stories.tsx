import preview from '@abmex/storybook/preview';
import { MarkdownRenderer } from '@abmex/ui-v2/MarkdownRenderer';
import { ChatBubble } from './ChatBubble';

/** Fixture for the consumer's streaming-rate readout; the real one is the consumer's own component. */
const Rate = ({ children }: { children: string }) => <span className="mt-1 text-xs text-fg-muted">{children}</span>;

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/ChatBubble',
  component: ChatBubble,
  args: { role: 'assistant', children: 'The summary is ready. It covers the three open questions from the notes.' },
  argTypes: {
    role: { control: 'inline-radio', options: ['user', 'assistant'] },
    streaming: { control: 'boolean' },
    error: { control: 'text' },
    children: { control: 'text' },
    footer: { control: false },
    className: { control: 'text' },
    ref: { control: false },
  },
  decorators: [Story => <ul className="m-0 flex max-w-xl list-none flex-col gap-2 bg-bg p-4"><Story /></ul>],
});

export const Default = meta.story({});

export const User = meta.story({ args: { role: 'user', children: 'Summarise notes.md in three bullet points.' } });

export const Streaming = meta.story({
  args: { streaming: true, children: 'The notes describe a release plan with three', footer: <Rate>42.3 tok/s</Rate> },
});

export const StreamingEmpty = meta.story({ args: { streaming: true, children: undefined } });

export const EmptySettled = meta.story({ args: { children: undefined } });

export const WithError = meta.story({
  args: { children: 'The notes describe a release plan', error: 'Reply stopped early. Send the message again to retry.' },
});

export const WithFooter = meta.story({ args: { footer: <Rate>38.7 tok/s</Rate> } });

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
      <ChatBubble role="assistant" footer={<Rate>41.2 tok/s</Rate>}>Two sections were added: owners and dates.</ChatBubble>
      <ChatBubble role="user">List the owners.</ChatBubble>
      <ChatBubble role="assistant" streaming footer={<Rate>39.5 tok/s</Rate>}>The owners are</ChatBubble>
    </>
  ),
});

/** An old failed message in a windowed list: the author is named for a screen reader, and the error is not announced again. */
export const NamedAndSilent = meta.story({
  args: { role: 'user', authorLabel: 'You', children: 'Send the plan to the team.', error: 'Not sent. Try again.', announceError: false },
});
