// StatusDot: a presentational atom with no RAC counterpart. Callers map their
// own status onto a tone; with `label` the dot is role="img" and named,
// without it is decorative (an adjacent label already names the state).
import type { HTMLAttributes, Ref } from 'react';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** StatusDot's look as a recipe (OD-1). */
export const statusDotVariants = tv({
  base: 'inline-block size-2 shrink-0 rounded-full',
  variants: {
    tone: { success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger', neutral: 'bg-fg-muted' },
    pulse: { true: 'motion-safe:animate-pulse-subtle', false: '' },
  },
  defaultVariants: { tone: 'neutral', pulse: false },
});

export interface StatusDotOwnProps extends StyleContract {
  /** @default 'neutral' */
  tone?: 'success' | 'warning' | 'danger' | 'neutral';
  /** Pulse for an in-flight or settling state. @default false */
  pulse?: boolean;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { StatusDot?: StatusDotOwnProps }
}

export interface StatusDotProps extends HTMLAttributes<HTMLSpanElement>, StatusDotOwnProps {
  /**
   * Classes added after the identity class `abmex-StatusDot` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-StatusDot'
   */
  className?: string;
  /** Accessible name; omit only when an adjacent label names the state. */
  label?: string;
  ref?: Ref<HTMLSpanElement>;
}

export function StatusDot(input: StatusDotProps) {
  const { unstyled, className, tone, pulse, label, ...props } = useDefaults('StatusDot', input);
  return (
    <span
      data-slot="status-dot"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
      className={mergeClassName(className, unstyled, 'abmex-StatusDot', statusDotVariants({ tone, pulse }))}
    />
  );
}
