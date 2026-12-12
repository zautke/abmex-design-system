// Popover: an atom on RAC Popover. RAC reuses Popover in DialogTrigger,
// MenuTrigger, Select and ComboBox, which give it its trigger, state and
// positioning through PopoverContext; this Popover consumes that context
// because it wraps RAC's.
import type { ReactElement, Ref } from 'react';
import { OverlayArrow as RACOverlayArrow, type OverlayArrowProps as RACOverlayArrowProps } from 'react-aria-components/Popover';
import { Popover as RACPopover, type PopoverProps as RACPopoverProps, type PopoverRenderProps } from 'react-aria-components/Popover';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** Popover's look as a recipe: `root` the overlay, `arrow` its arrow (OD-1). */
export const popoverVariants = tv({
  slots: {
    root: [
      'rounded-base border border-border bg-overlay text-fg shadow-overlay z-layer-dropdown outline-none',
      // tw-animate-css: fade, plus a short slide away from the trigger; timed by motion tokens.
      'entering:animate-in entering:fade-in exiting:animate-out exiting:fade-out entering:animation-duration-fast exiting:animation-duration-fast entering:ease-base exiting:ease-base',
      'entering:placement-bottom:slide-in-from-top-1 entering:placement-top:slide-in-from-bottom-1 entering:placement-left:slide-in-from-right-1 entering:placement-right:slide-in-from-left-1',
    ],
    arrow: [
      'size-2 rotate-45 border-border bg-overlay',
      // A rotated square straddling the overlay's edge; the two borders that face the trigger show.
      'placement-top:-translate-y-1/2 placement-top:border-b placement-top:border-r placement-bottom:translate-y-1/2 placement-bottom:border-t placement-bottom:border-l',
      'placement-left:-translate-x-1/2 placement-left:border-t placement-left:border-r placement-right:translate-x-1/2 placement-right:border-b placement-right:border-l',
    ],
  },
});
const styles = popoverVariants();

export type PopoverOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Popover?: PopoverOwnProps }
}

export interface PopoverProps extends RACPopoverProps, PopoverOwnProps {
  /**
   * Classes added after the identity class `abmex-Popover` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Popover'
   */
  className?: RACPopoverProps['className'];
  ref?: Ref<HTMLElement>;
}

export interface PopoverArrowProps extends RACOverlayArrowProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Popover');

function Root(input: PopoverProps) {
  const { unstyled, className, ...props } = useDefaults('Popover', input);
  return (
    <Scope value={{ unstyled }}>
      <RACPopover data-slot="popover" {...props} className={composeClassName<PopoverRenderProps>(className, unstyled, 'abmex-Popover', () => styles.root())} />
    </Scope>
  );
}

/**
 * `Popover` (root) with `.Arrow` (RAC OverlayArrow): the arrow that points from the popover to its
 * trigger. It follows the placement RAC resolves (`placement-top:` and the like), flips included.
 */
export const Popover = Object.assign(Root, {
  Arrow: partOf<PopoverArrowProps>(usePart, 'Popover', 'Arrow', RACOverlayArrow, { rac: true, defaults: styles.arrow() }) as (props: PopoverArrowProps) => ReactElement,
});
