// ChatBubble: one chat message. Bespoke on purpose: the tail radius and the role-mirrored layout are the
// identity of the surface, and the `--color-chat-bubble-*` tokens theme it. It knows nothing about message shape.
// Renders an `li`: place it inside the message list's `ul`.
import type { LiHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../cn';
import { StreamingCursor } from '../StreamingCursor';

export interface ChatBubbleProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'children'> {
  role: 'user' | 'assistant';
  /**
   * The rendered message body. Pass a `MarkdownRenderer`, plain text, or any
   * node; the bubble deliberately knows nothing about message shape.
   */
  children?: ReactNode;
  /** Shows the blinking caret after the body. */
  streaming?: boolean;
  /** Error text rendered under the body; also dims the bubble. */
  error?: string;
  /**
   * Whether assistive technology announces `error` when it appears. Set false for a message that is not new, as in a
   * windowed list, which mounts old messages while the reader scrolls: the error is then read in its place only.
   * @default true
   */
  announceError?: boolean;
  /** Who wrote the message, read before it by assistive technology and not shown: the bubble's side and colour say it to the eye only. */
  authorLabel?: string;
  /** Slot below the bubble, aligned to the same edge. This is where the assistant's streaming rate goes. */
  footer?: ReactNode;
  /**
   * Classes added after the identity class `abmex-ChatBubble` and the default classes.
   * @default 'abmex-ChatBubble'
   */
  className?: string;
  ref?: Ref<HTMLLIElement>;
}

function isEmpty(children: ReactNode): boolean {
  return children == null || children === '' || children === false;
}

export function ChatBubble({ role, children, streaming = false, error, announceError = true, authorLabel, footer, className, ...props }: ChatBubbleProps) {
  const isUser = role === 'user';
  return (
    <li
      data-slot="chat-bubble"
      data-role={role}
      {...props}
      className={cn('abmex-ChatBubble flex w-full min-w-0 flex-col', isUser ? 'items-end' : 'items-start', className)}
    >
      <div
        className={cn(
          'relative min-w-0 max-w-[85%] overflow-hidden rounded-2xl px-3 py-2 text-sm leading-relaxed [overflow-wrap:anywhere]',
          isUser
            ? 'rounded-br-sm bg-surface-2 text-fg'
            : 'rounded-bl-sm border border-border bg-surface text-fg',
          error ? 'opacity-70' : '',
        )}
      >
        <div className="flex min-w-0 max-w-full flex-col">
          {authorLabel && <span className="sr-only">{authorLabel}: </span>}
          {/* An empty, settled message is a message the model never filled in: say so with an ellipsis
              rather than collapsing the bubble to nothing. */}
          {isEmpty(children) ? (streaming ? null : '…') : children}
          {streaming && <StreamingCursor />}
          {error && <span role={announceError ? 'alert' : undefined} className="mt-1 block text-xs text-danger-soft-fg">{error}</span>}
        </div>
      </div>
      {footer}
    </li>
  );
}
