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

export function ChatBubble({ role, children, streaming = false, error, footer, className, ...props }: ChatBubbleProps) {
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
          'min-w-0 max-w-[85%] overflow-hidden rounded-2xl px-3 py-2 text-sm leading-relaxed [overflow-wrap:anywhere]',
          isUser
            ? 'rounded-br-sm bg-chat-bubble-user-bg text-chat-bubble-user-text'
            : 'rounded-bl-sm border border-chat-bubble-ai-border bg-chat-bubble-ai-bg text-chat-bubble-ai-text',
          error ? 'opacity-70' : '',
        )}
      >
        <div className="flex min-w-0 max-w-full flex-col">
          {/* An empty, settled message is a message the model never filled in: say so with an ellipsis
              rather than collapsing the bubble to nothing. */}
          {isEmpty(children) ? (streaming ? null : '…') : children}
          {streaming && <StreamingCursor />}
          {error && <span role="alert" className="mt-1 block text-xs text-chat-error-text">{error}</span>}
        </div>
      </div>
      {footer}
    </li>
  );
}
