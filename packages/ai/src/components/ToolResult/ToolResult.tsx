// ToolResult: a collapsed summary of a tool call that opens to show its output. On the ui-v2 Disclosure
// (RAC owns aria-expanded/aria-controls and the keyboard behaviour); v1 used a native `details`.
import { useEffect, useState, type ReactNode } from 'react';
import { Disclosure, type DisclosureProps, type DisclosureTriggerProps } from '@abmex/ui-v2/Disclosure';
import { cn } from '../cn';

export interface ToolResultProps extends Omit<DisclosureProps, 'children'> {
  /** The always-visible line: what the tool did. */
  summary: ReactNode;
  /** The output shown when open. Whitespace is preserved. */
  children?: ReactNode;
  /** Open state, as v1's `open`. Follows the prop when it changes; the user can still toggle it. For full control use `isExpanded`. */
  open?: boolean;
  /** Props for the summary button (v1: the `summary` element). */
  summaryProps?: DisclosureTriggerProps;
  /**
   * Classes added after the identity class `abmex-ToolResult` and the default classes.
   * @default 'abmex-ToolResult'
   */
  className?: string;
}

export function ToolResult({ summary, summaryProps, open, children, className, onExpandedChange, isExpanded, defaultExpanded, ...props }: ToolResultProps) {
  // `open` seeds the state and re-seeds it whenever the prop changes.
  const [openState, setOpenState] = useState(open ?? defaultExpanded ?? false);
  useEffect(() => { if (open !== undefined) setOpenState(open); }, [open]);
  const { className: summaryClassName, ...summaryRest } = summaryProps ?? {};
  return (
    <Disclosure
      data-slot="tool-result"
      isExpanded={isExpanded ?? openState}
      onExpandedChange={(next) => { setOpenState(next); onExpandedChange?.(next); }}
      {...props}
      className={cn('abmex-ToolResult not-prose my-2 rounded-lg border code-surface px-3 py-2 text-sm', className)}
    >
      <Disclosure.Trigger
        {...summaryRest}
        className={(state) => cn('h-auto justify-start px-0 py-0 text-start font-medium hover:bg-transparent pressed:bg-transparent', typeof summaryClassName === 'function' ? summaryClassName(state) : summaryClassName)}
      >
        <Disclosure.Indicator />
        {summary}
      </Disclosure.Trigger>
      <Disclosure.Panel className="px-0 pb-0">
        <div className="mt-2 whitespace-pre-wrap text-xs opacity-80">{children}</div>
      </Disclosure.Panel>
    </Disclosure>
  );
}
