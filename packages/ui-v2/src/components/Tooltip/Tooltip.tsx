// Tooltip: an atom on RAC Tooltip. RAC's TooltipTrigger (re-exported here
// unchanged, because it renders no element) gives it its state, trigger and
// positioning through TooltipContext; this Tooltip consumes that context
// because it wraps RAC's. The trigger is any focusable element, such as the
// ABMEX Button.
import type { Ref } from 'react';
import { Tooltip as RACTooltip, type TooltipProps as RACTooltipProps, type TooltipRenderProps } from 'react-aria-components/Tooltip';
import { tv } from 'tailwind-variants';
import { composeClassName, useDefaults, type StyleContract } from '../../contract/contract';

export { TooltipTrigger } from 'react-aria-components/Tooltip';
export type { TooltipTriggerComponentProps as TooltipTriggerProps } from 'react-aria-components/Tooltip';

/** Tooltip's look as a recipe (OD-1). */
export const tooltipVariants = tv({
  base: [
    'max-w-64 rounded-base border border-border bg-surface-3 px-2 py-1 text-sm text-fg shadow-overlay z-layer-tooltip',
    'data-entering:animate-fade-in data-exiting:animate-fade-out',
  ],
});

export type TooltipOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Tooltip?: TooltipOwnProps }
}

export interface TooltipProps extends RACTooltipProps, TooltipOwnProps {
  /**
   * Classes added after the identity class `abmex-Tooltip` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Tooltip'
   */
  className?: RACTooltipProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export function Tooltip(input: TooltipProps) {
  const { unstyled, className, ...props } = useDefaults('Tooltip', input);
  return <RACTooltip data-slot="tooltip" {...props} className={composeClassName<TooltipRenderProps>(className, unstyled, 'abmex-Tooltip', () => tooltipVariants())} />;
}
