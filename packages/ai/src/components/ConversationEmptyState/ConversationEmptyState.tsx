// ConversationEmptyState: the line shown in place of an empty conversations list. A ui-v2 Text.
import type { HTMLAttributes, Ref } from 'react';
import { Text } from '@abmex/ui-v2/Text';
import { cn } from '../cn';

export interface ConversationEmptyStateProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** True when the list is empty because a search excluded everything. */
  filtered?: boolean;
  /**
   * Classes added after the identity class `abmex-ConversationEmptyState` and the default classes.
   * @default 'abmex-ConversationEmptyState'
   */
  className?: string;
  ref?: Ref<HTMLElement>;
}

export function ConversationEmptyState({ filtered = false, className, ...props }: ConversationEmptyStateProps) {
  return (
    <Text
      as="p"
      tone="muted"
      data-slot="conversation-empty-state"
      {...props}
      className={cn('abmex-ConversationEmptyState mt-4 text-center text-xs', className)}
    >
      {filtered ? 'No matches found.' : 'No conversations yet.'}
    </Text>
  );
}
