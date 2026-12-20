// StreamingCursor: the blinking block caret at the tail of a message that is still streaming.
// Decorative: hidden from assistive technology. The `blink` keyframes come from the consumer's Tailwind theme.
import type { HTMLAttributes, Ref } from 'react';
import { cn } from '../cn';

export interface StreamingCursorProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * Classes added after the identity class `abmex-StreamingCursor` and the default classes.
   * @default 'abmex-StreamingCursor'
   */
  className?: string;
  ref?: Ref<HTMLSpanElement>;
}

export function StreamingCursor({ className, ...props }: StreamingCursorProps) {
  return (
    <span
      aria-hidden
      data-slot="streaming-cursor"
      {...props}
      className={cn('abmex-StreamingCursor ml-0.5 inline-block animate-[blink_1s_step-end_infinite]', className)}
    >
      ▋
    </span>
  );
}
