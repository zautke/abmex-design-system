// ModelBadgeRow: a left-aligned marker in the message stream noting which model answers from here on.
// Renders an `li`: place it inside the message list's `ul`. (Was `ModelInfoRow`.)
import type { LiHTMLAttributes, Ref } from 'react';
import { cn } from '../cn';

export interface ModelBadgeRowProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'children'> {
  /**
   * WIRING: the display string only. Derive it from your model snapshot;
   * this row does not know what a model is.
   */
  label: string;
  /**
   * Classes added after the identity class `abmex-ModelBadgeRow` and the default classes.
   * @default 'abmex-ModelBadgeRow'
   */
  className?: string;
  ref?: Ref<HTMLLIElement>;
}

export function ModelBadgeRow({ label, className, ...props }: ModelBadgeRowProps) {
  return (
    <li data-slot="model-badge-row" {...props} className={cn('abmex-ModelBadgeRow flex justify-start', className)}>
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-fg-muted">
        {/* v1 used a HeroUI Chip; ui-v2 has no static chip, so the pill is inlined here. */}
        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs tracking-[0.16em]">{label}</span>
        <span className="h-px w-10 bg-surface-3" aria-hidden />
      </div>
    </li>
  );
}
