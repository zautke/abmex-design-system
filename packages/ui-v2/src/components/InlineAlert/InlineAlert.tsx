// InlineAlert: a presentational atom with no RAC counterpart. A notice that sits
// in the flow of the page beside what it is about (a degraded result, a failed
// request with a retry), unlike a toast, which floats and goes away. The tone
// sets the colour and the live-region role: `danger` is role="alert" (announced
// at once), the others role="status" (announced politely). The title, the body
// and the action are parts the component renders by itself; configure them
// through `slotProps` (OD-2). The action is whatever control the caller passes.
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn, mergeSlotProps, useDefaults, type SlotPart, type StyleContract } from '../../contract/contract';

/** InlineAlert's look as a recipe, one function per part (OD-1); `tone` is a root variant. */
export const inlineAlertVariants = tv({
  slots: {
    root: 'flex min-w-0 items-start gap-2 rounded-base px-3 py-2 text-sm',
    content: 'flex min-w-0 flex-1 flex-col gap-0.5',
    title: 'font-semibold',
    body: 'min-w-0 wrap-anywhere',
    action: 'shrink-0',
  },
  variants: {
    tone: {
      info: { root: 'bg-info-soft text-info-soft-fg' },
      warning: { root: 'bg-warning-soft text-warning-soft-fg' },
      danger: { root: 'bg-danger-soft text-danger-soft-fg' },
    },
  },
  defaultVariants: { tone: 'info' },
});

export type InlineAlertTone = 'info' | 'warning' | 'danger';

export interface InlineAlertOwnProps extends StyleContract {
  /** The colour and the live-region role: `danger` is `alert`, the others `status`. @default 'info' */
  tone?: InlineAlertTone;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { InlineAlert?: InlineAlertOwnProps }
}

export interface InlineAlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, InlineAlertOwnProps {
  /**
   * Classes added after the identity class `abmex-InlineAlert` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-InlineAlert'
   */
  className?: string;
  /** A short heading line above the body. */
  title?: ReactNode;
  /** The message. */
  children?: ReactNode;
  /** A control beside the message, for example a retry Button. */
  action?: ReactNode;
  ref?: Ref<HTMLDivElement>;
  /** The internally rendered parts (OD-2). */
  slotProps?: {
    title?: HTMLAttributes<HTMLElement> & SlotPart;
    body?: HTMLAttributes<HTMLElement> & SlotPart;
    action?: HTMLAttributes<HTMLElement> & SlotPart;
  };
}

export function InlineAlert(input: InlineAlertProps) {
  const { tone = 'info', title, children, action, unstyled, className, slotProps, ...props } = useDefaults('InlineAlert', input);
  const styles = inlineAlertVariants({ tone });
  const part = (name: 'title' | 'body' | 'action') =>
    mergeSlotProps(
      { 'data-slot': `inline-alert-${name}`, className: cn(`abmex-InlineAlert-${name[0]!.toUpperCase()}${name.slice(1)}`, !unstyled && styles[name]()) } as SlotPart,
      slotProps?.[name],
      undefined,
    );
  return (
    <div
      data-slot="inline-alert"
      data-tone={tone}
      role={tone === 'danger' ? 'alert' : 'status'}
      {...props}
      className={cn('abmex-InlineAlert', !unstyled && styles.root(), className)}
    >
      <div className={cn(!unstyled && styles.content())}>
        {title != null && title !== false ? <div {...part('title')}>{title}</div> : null}
        {children != null && children !== false ? <div {...part('body')}>{children}</div> : null}
      </div>
      {action != null && action !== false ? <div {...part('action')}>{action}</div> : null}
    </div>
  );
}
