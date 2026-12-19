import type { ReactNode } from 'react';
import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { ProgressBarFill, ProgressBarOutput, ProgressBarRoot, ProgressBarTrack } from '@heroui/react';
import { createPart, createScope, usePart } from '../../internal/part';
import type { Part, PartOwnProps, PartProps } from '../../internal/part';

export interface ProgressOwnProps extends PartOwnProps {
  /** Current value, from 0 to `max`. Omit for indeterminate progress. */
  value?: number;
  /** Default 100. */
  max?: number;
  children?: ReactNode;
}
export type ProgressProps = PartProps<'div'> & Omit<ProgressOwnProps, keyof PartOwnProps>;

const scope = createScope<{ unstyled: boolean; indeterminate: boolean }>('Progress');

const Track = createPart(scope, 'Track', { slot: 'progress-track', element: 'div', engine: ProgressBarTrack, className: 'relative h-2 w-full overflow-hidden rounded-base bg-surface-2' });
// Determinate: the engine sets the width. Indeterminate: a third-width bar slides across on the token animation.
const Fill = ((input: PropBag) => {
  const ctx = scope.useScope('Fill');
  return usePart(input, {
    slot: 'progress-fill', element: 'div', engine: ProgressBarFill,
    className: `h-full bg-primary ${ctx.indeterminate ? 'w-1/3 animate-progress-indeterminate' : 'transition-all duration-base'}`,
  }, ctx.unstyled).render();
}) as unknown as Part<'div'>;
const Value = createPart(scope, 'Value', { slot: 'progress-value', element: 'span', engine: ProgressBarOutput, className: 'text-xs text-fg-muted tabular-nums' });

/** Determinate or indeterminate progress. Needs an accessible name (`aria-label` or `aria-labelledby`). Parts: Track, Fill, Value. */
const Root = (({ value, max = 100, children, ...input }: PropBag & ProgressOwnProps) => {
  const root = usePart({ ...input }, { slot: 'progress', element: 'div', engine: ProgressBarRoot, className: 'flex w-full flex-col gap-1' }, false,
    { value: value ?? 0, maxValue: max, isIndeterminate: value === undefined });
  const content = children ?? <Track><Fill /></Track>;
  return <scope.Context value={{ unstyled: root.unstyled, indeterminate: value === undefined }}>{root.render({ ...root.props, children: content })}</scope.Context>;
}) as unknown as PrimitiveComponent<'div', ProgressOwnProps, PrimitiveState>;

export const Progress = Object.assign(Root, { Track, Fill, Value });
