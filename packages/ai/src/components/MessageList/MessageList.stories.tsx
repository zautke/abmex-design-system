import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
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
    windowed: { control: 'boolean' },
    live: { control: 'inline-radio', options: ['polite', 'off'] },
    resumeLabel: { control: 'text' },
    estimateRowSize: { control: 'number' },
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

const words = 'the release plan names steps owners and dates for every part of the work and says who decides'.split(' ');
const textOf = (i: number) => Array.from({ length: 4 + ((i * 13) % 60) }, (_, w) => words[(i + w * 7) % words.length]).join(' ');

/**
 * Ten thousand messages. Only those near the viewport are mounted, the list follows a growing reply without a
 * `scrollKey`, and a reader who has scrolled up keeps their place.
 */
export const Windowed = meta.story({
  args: { windowed: true, estimateRowSize: 90, lastFromUser: false },
  parameters: { docs: { source: { code: `<MessageList windowed estimateRowSize={90}>
  {messages.map((message) => (
    <ChatBubble key={message.id} role={message.role}>{message.text}</ChatBubble>
  ))}
</MessageList>` } } },
  render: function Render(args) {
    const [count, setCount] = useState(10_000);
    const [reply, setReply] = useState(1);
    return (
      <>
        <MessageList {...args} scrollKey={count}>
          {Array.from({ length: count }, (_, i) => (
            <ChatBubble key={i} role={i % 2 ? 'assistant' : 'user'}>{i === count - 1 ? `${textOf(i)} ${words.slice(0, reply % words.length).join(' ').repeat(1 + Math.floor(reply / 5))}` : textOf(i)}</ChatBubble>
          ))}
          <ChatBubble key="pending" role="assistant"><MessageList.Skeleton /></ChatBubble>
        </MessageList>
        <div className="flex gap-2 p-2">
          <Button variant="outline" size="sm" onPress={() => setCount((c) => c + 1)}>Add message</Button>
          <Button variant="outline" size="sm" onPress={() => setReply((r) => r + 5)}>Grow reply</Button>
        </div>
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const log = canvas.getByRole('log');
    const fromEnd = () => log.scrollHeight - log.clientHeight - log.scrollTop;
    await expect(log.children.length).toBeLessThan(60);
    await expect(log).toHaveAttribute('aria-live', 'off');
    await expect(fromEnd()).toBeLessThan(1);
    const start = performance.now();
    await userEvent.click(canvas.getByRole('button', { name: 'Grow reply' }));
    console.info(`MessageList windowed, 10,000 children: a reply grew in ${(performance.now() - start).toFixed(1)} ms, click included`);
    await expect(fromEnd()).toBeLessThan(1);
    log.scrollTop -= 400;
    const resume = await canvas.findByRole('button', { name: '↓ Resume' });
    await waitFor(() => expect(args.onScrollStateChange).toHaveBeenLastCalledWith({ atBottom: false, frozen: true }));
    const place = log.scrollTop;
    await userEvent.click(canvas.getByRole('button', { name: 'Add message' }));
    await expect(log.scrollTop).toBe(place);
    await userEvent.click(resume);
    await waitFor(() => expect(fromEnd()).toBeLessThan(1));
    await expect(canvas.queryByRole('button', { name: '↓ Resume' })).toBeNull();
  },
});

/** `MessageList.Skeleton` inside a bubble stands in for text that is not ready. */
export const SkeletonRow = meta.story({
  args: {
    children: (
      <>
        <ChatBubble role="user">Who owns the docs?</ChatBubble>
        <ChatBubble role="assistant"><MessageList.Skeleton /></ChatBubble>
      </>
    ),
  },
});
