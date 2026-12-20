// ConnectionIndicator: a status dot and a label for "are any providers connected". The consumer
// probes its providers and reduces the result to a count and a label ("Ollama · 3 models"); this
// view knows nothing about providers, URLs or keys.
import type { HTMLAttributes, Ref } from 'react';
import { StatusDot } from '@abmex/ui-v2/StatusDot';
import { cn } from '../cn';

export interface ConnectionIndicatorProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** How many providers answered the consumer's probe. Zero shows the disconnected state. */
  connectedCount: number;
  /** True while the probe is running; shows a pulsing dot and "Connecting…". */
  isLoading: boolean;
  /** Shown when at least one provider is connected, for example "Ollama · 3 models". */
  label: string;
  /**
   * Classes added after the identity class `abmex-ConnectionIndicator` and the default classes.
   * @default 'abmex-ConnectionIndicator'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

type Shown = { tone: 'success' | 'warning' | 'danger'; pulse: boolean; text: string; name: string };

function shown(connectedCount: number, isLoading: boolean, label: string): Shown {
  if (isLoading) return { tone: 'warning', pulse: true, text: 'Connecting…', name: 'Connecting' };
  if (connectedCount === 0) return { tone: 'danger', pulse: false, text: 'No providers connected', name: 'Disconnected' };
  return { tone: 'success', pulse: false, text: label, name: 'Connected' };
}

export function ConnectionIndicator({ connectedCount, isLoading, label, className, ...props }: ConnectionIndicatorProps) {
  const { tone, pulse, text, name } = shown(connectedCount, isLoading, label);
  return (
    <div
      role="status"
      aria-label={name}
      data-slot="connection-indicator"
      data-state={name.toLowerCase()}
      {...props}
      className={cn('abmex-ConnectionIndicator flex items-center gap-2', className)}
    >
      <StatusDot tone={tone} pulse={pulse} className="size-2.5" />
      <span className="text-xs font-medium text-conn-label">{text}</span>
    </div>
  );
}
