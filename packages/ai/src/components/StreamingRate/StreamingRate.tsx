// StreamingRate: dumb readout for a generation rate. Compute the figure with `useStreamingRate`
// (../useStreamingRate); this view only formats it.
import type { HTMLAttributes, Ref } from 'react';
import { StatusDot } from '@abmex/ui-v2/StatusDot';
import { cn } from '../cn';

export interface StreamingRateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  value: number;
  /** Free-form so a consumer can quote tokens, words, or anything else. */
  unit: string;
  /** Shows the pulsing dot that marks the figure as sampled, not final. */
  live?: boolean;
  /**
   * Classes added after the identity class `abmex-StreamingRate` and the default classes.
   * @default 'abmex-StreamingRate'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function StreamingRate({ value, unit, live = false, className, ...props }: StreamingRateProps) {
  return (
    <div
      data-slot="streaming-rate"
      data-live={live ? 'true' : undefined}
      {...props}
      className={cn('abmex-StreamingRate mt-0.5 flex items-center gap-1.5 px-1 text-xs text-fg-muted', className)}
    >
      {live ? <StatusDot pulse className="size-1.5 bg-primary" /> : null}
      <span className="font-bold tabular-nums">{value.toFixed(1)}</span>
      <span className="font-medium text-fg-muted">{unit}</span>
    </div>
  );
}
