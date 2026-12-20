// ChatEmptyState: the placeholder shown in place of the message list before the first message.
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../cn';

export interface ChatEmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  /** @default 'Send a message to start chatting.' */
  children?: ReactNode;
  /**
   * Classes added after the identity class `abmex-ChatEmptyState` and the default classes.
   * @default 'abmex-ChatEmptyState'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function ChatEmptyState({ children = 'Send a message to start chatting.', className, ...props }: ChatEmptyStateProps) {
  return (
    <div
      data-slot="chat-empty-state"
      {...props}
      className={cn('abmex-ChatEmptyState flex flex-1 items-center justify-center text-sm text-chat-empty-text', className)}
    >
      {children}
    </div>
  );
}
