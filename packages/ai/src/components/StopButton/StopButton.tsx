// StopButton: the stop affordance, shown in place of SendButton while streaming. An IconButton
// (ui-v2, danger variant), with a filled square.
import type { Ref } from 'react';
import { SquareGlyph } from '@abmex/ui-v2/Glyph';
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

export function StopButton({ onStop, disabled = false, className, ...props }: StopButtonProps) {
  return (
    <IconButton
      {...props}
      data-slot="stop-button"
      variant="danger"
      size="md"
      label="Stop generation"
      icon={<SquareGlyph fill="currentColor" />}
      isDisabled={disabled}
      onPress={onStop}
      className={cn('abmex-StopButton rounded-lg', className)}
    />
  );
}
