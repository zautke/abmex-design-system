// SendButton: the send affordance of the composer, an IconButton (ui-v2) with an up arrow.
import type { Ref } from 'react';
import { IconButton } from '@abmex/ui-v2/IconButton';
import { cn } from '../cn';

export interface SendButtonProps {
  onSend: () => void;
  /** Disable when the composer is empty or the transport is unavailable. */
  disabled?: boolean;
  /**
   * Classes added after the identity class `abmex-SendButton` and the default classes.
   * @default 'abmex-SendButton'
   */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

function ArrowUp() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  );
}

export function SendButton({ onSend, disabled = false, className, ...props }: SendButtonProps) {
  return (
    <IconButton
      {...props}
      data-slot="send-button"
      variant="solid"
      size="md"
      label="Send message"
      icon={<ArrowUp />}
      isDisabled={disabled}
      onPress={onSend}
      className={cn('abmex-SendButton rounded-lg', className)}
    />
  );
}
