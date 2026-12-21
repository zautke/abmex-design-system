// StopButton: the stop affordance, shown in place of SendButton while streaming. An IconButton
// (ui-v2, danger variant), with a filled square.
import type { Ref } from 'react';
import { IconButton } from '@abmex/ui-v2/IconButton';
import { cn } from '../cn';

export interface StopButtonProps {
  onStop: () => void;
  disabled?: boolean;
  /**
   * Classes added after the identity class `abmex-StopButton` and the default classes.
   * @default 'abmex-StopButton'
   */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

function Square() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden>
      <rect x="5" y="5" width="14" height="14" rx="2" />
    </svg>
  );
}

export function StopButton({ onStop, disabled = false, className, ...props }: StopButtonProps) {
  return (
    <IconButton
      {...props}
      data-slot="stop-button"
      variant="danger"
      size="md"
      label="Stop generation"
      icon={<Square />}
      isDisabled={disabled}
      onPress={onStop}
      className={cn('abmex-StopButton rounded-lg', className)}
    />
  );
}
