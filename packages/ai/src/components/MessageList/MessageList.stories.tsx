import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '@abmex/ui-v2/Button';
import { ChatBubble } from '../ChatBubble';
import { ModelBadgeRow } from '../ModelBadgeRow';
import { MessageList } from './MessageList';

/** Fixtures for rows owned by other components (the consumer's rate readout and system notice). */
const Rate = ({ children }: { children: string }) => <span className="mt-1 text-xs text-fg-muted">{children}</span>;
const Notice = ({ children }: { children: string }) => <li className="text-center text-xs text-fg-muted">{children}</li>;

const history = [
  { id: 'u1', role: 'user' as const, text: 'What is in notes.md?' },
  { id: 'a1', role: 'assistant' as const, text: 'It holds the release plan: steps, owners and dates.' },
  { id: 'u2', role: 'user' as const, text: 'Who owns the docs?' },
  { id: 'a2', role: 'assistant' as const, text: 'Writer A owns the docs, due in 2 days.' },
  { id: 'u3', role: 'user' as const, text: 'And the build?' },
  { id: 'a3', role: 'assistant' as const, text: 'Engineer B owns the build, due in 4 days.' },
];

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/MessageList',
  component: MessageList,
  args: {
    scrollKey: history.length,
    onScrollStateChange: fn(),
    children: (
      <>
        <ModelBadgeRow label="model-a" />
        {history.map(m => <ChatBubble key={m.id} role={m.role}>{m.text}</ChatBubble>)}
      </>
    ),
  },
  argTypes: {
    streaming: { control: 'boolean' },
    lastFromUser: { control: 'boolean' },
    showResumeButton: { control: 'boolean' },
    label: { control: 'text' },
    scrollKey: { control: false },
    children: { control: false },
    onScrollStateChange: { control: false },
    className: { control: 'text' },
    ref: { control: false },
  },
  decorators: [Story => <div className="flex h-96 max-w-xl flex-col border border-border bg-bg"><Story /></div>],
});

export const Default = meta.story({});

export const Streaming = meta.story({
  args: {
    streaming: true,
    children: (
      <>
        <ModelBadgeRow label="model-a" />
        <ChatBubble role="user">Summarise notes.md in one line.</ChatBubble>
        <ChatBubble role="assistant" streaming footer={<Rate>40.1 tok/s</Rate>}>A release plan with three steps</ChatBubble>
      </>
    ),
  },
});

export const WithNotices = meta.story({
  args: {
    children: (
      <>
        <ModelBadgeRow label="model-a" />
        <ChatBubble role="user">Write a long summary.</ChatBubble>
        <ChatBubble role="assistant" error="Reply stopped early. Send the message again to retry.">The summary starts with</ChatBubble>
        <Notice>Generation stopped</Notice>
        <ModelBadgeRow label="model-b" />
        <ChatBubble role="user">Try again.</ChatBubble>
        <ChatBubble role="assistant">The notes describe a release plan with three steps and two owners.</ChatBubble>
      </>
    ),
  },
});

export const LongHistory = meta.story({
  // Forty generated bubbles; the snippet shows the pattern instead of printing all.
  parameters: { docs: { source: { code: `<MessageList scrollKey={messages.length}>
  {messages.map((message) => (
    <ChatBubble key={message.id} role={message.role}>{message.text}</ChatBubble>
  ))}
</MessageList>` } } },
  args: {
    scrollKey: 40,
    children: Array.from({ length: 40 }, (_, i) => (
      <ChatBubble key={i} role={i % 2 ? 'assistant' : 'user'}>{i % 2 ? `Reply ${(i + 1) / 2}: noted.` : `Message ${i / 2 + 1}: add another item to the list.`}</ChatBubble>
    )),
  },
});

/** Scroll up, then add a message: the list holds position and offers the resume pill. */
export const Growing = meta.story({
  render: function Render(args) {
    const [count, setCount] = useState(12);
    return (
      <>
        <MessageList {...args} scrollKey={count}>
          {Array.from({ length: count }, (_, i) => (
            <ChatBubble key={i} role={i % 2 ? 'assistant' : 'user'}>{`Message ${i + 1}`}</ChatBubble>
          ))}
        </MessageList>
        <div className="p-2">
          <Button variant="outline" size="sm" onPress={() => setCount(c => c + 1)}>Add message</Button>
        </div>
      </>
    );
  },
});

export const Empty = meta.story({ args: { children: null, scrollKey: 0 } });
