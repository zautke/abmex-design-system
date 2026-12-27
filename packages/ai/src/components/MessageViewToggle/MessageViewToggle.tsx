// MessageViewToggle: switches the message stream between rendered text and verbatim JSON.
// A single-selection ui-v2 ToggleButtonGroup that cannot be emptied.
import type { Ref } from 'react';
import { ToggleButton } from '@abmex/ui-v2/ToggleButton';
import { ToggleButtonGroup } from '@abmex/ui-v2/ToggleButtonGroup';
import { cn } from '../cn';

export type MessageViewMode = 'text' | 'json';

export interface MessageViewToggleProps {
  mode: MessageViewMode;
  onChange: (mode: MessageViewMode) => void;
  /**
   * Classes added after the identity class `abmex-MessageViewToggle` and the default classes.
   * @default 'abmex-MessageViewToggle'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function MessageViewToggle({ mode, onChange, className, ...props }: MessageViewToggleProps) {
  return (
    <ToggleButtonGroup
      data-slot="message-view-toggle"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[mode]}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next === 'text' || next === 'json') onChange(next);
      }}
      aria-label="Message view"
      {...props}
      className={cn('abmex-MessageViewToggle text-xs uppercase tracking-[0.14em]', className)}
    >
      <ToggleButton id="text" size="sm">Text</ToggleButton>
      <ToggleButton id="json" size="sm">JSON</ToggleButton>
    </ToggleButtonGroup>
  );
}
