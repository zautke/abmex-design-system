// Tooltip: an atom on RAC Tooltip. RAC's TooltipTrigger (re-exported here
// unchanged, because it renders no element) gives it its state, trigger and
// positioning through TooltipContext; this Tooltip consumes that context
// because it wraps RAC's. The trigger is any focusable element, such as the
// ABMEX Button.
import type { ReactElement, Ref } from 'react';
import { OverlayArrow as RACOverlayArrow, type OverlayArrowProps as RACOverlayArrowProps } from 'react-aria-components/Tooltip';
import { Tooltip as RACTooltip, type TooltipProps as RACTooltipProps, type TooltipRenderProps } from 'react-aria-components/Tooltip';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

export { TooltipTrigger } from 'react-aria-components/Tooltip';
export type { TooltipTriggerComponentProps as TooltipTriggerProps } from 'react-aria-components/Tooltip';

/** Tooltip's look as a recipe: `root` the overlay, `arrow` its arrow (OD-1). */
export const tooltipVariants = tv({
  slots: {
    root: [
      'max-w-64 rounded-base border border-border bg-surface-3 px-2 py-1 text-sm text-fg shadow-overlay z-layer-tooltip',
      // tw-animate-css: fade, plus a short slide away from the trigger; timed by motion tokens.
      'entering:animate-in entering:fade-in exiting:animate-out exiting:fade-out entering:animation-duration-fast exiting:animation-duration-fast entering:ease-base exiting:ease-base',
      'entering:placement-bottom:slide-in-from-top-1 entering:placement-top:slide-in-from-bottom-1 entering:placement-left:slide-in-from-right-1 entering:placement-right:slide-in-from-left-1',
    ],
    arrow: [
      'size-2 rotate-45 border-border bg-surface-3',
      // A rotated square straddling the overlay's edge; the two borders that face the trigger show.
      'placement-top:-translate-y-1/2 placement-top:border-b placement-top:border-r placement-bottom:translate-y-1/2 placement-bottom:border-t placement-bottom:border-l',
      'placement-left:-translate-x-1/2 placement-left:border-t placement-left:border-r placement-right:translate-x-1/2 placement-right:border-b placement-right:border-l',
    ],
  },
});
const styles = tooltipVariants();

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

export interface TooltipArrowProps extends RACOverlayArrowProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Tooltip');

function Root(input: TooltipProps) {
  const { unstyled, className, ...props } = useDefaults('Tooltip', input);
  return (
    <Scope value={{ unstyled }}>
      <RACTooltip data-slot="tooltip" {...props} className={composeClassName<TooltipRenderProps>(className, unstyled, 'abmex-Tooltip', () => styles.root())} />
    </Scope>
  );
}

/**
 * `Tooltip` (root) with `.Arrow` (RAC OverlayArrow): the arrow that points from the tooltip to its
 * trigger. It follows the placement RAC resolves (`placement-top:` and the like), flips included.
 */
export const Tooltip = Object.assign(Root, {
  Arrow: partOf<TooltipArrowProps>(usePart, 'Tooltip', 'Arrow', RACOverlayArrow, { rac: true, defaults: styles.arrow() }) as (props: TooltipArrowProps) => ReactElement,
});
