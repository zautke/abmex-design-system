// Popover: an atom on RAC Popover. RAC reuses Popover in DialogTrigger,
// MenuTrigger, Select and ComboBox, which give it its trigger, state and
// positioning through PopoverContext; this Popover consumes that context
// because it wraps RAC's.
import type { Ref } from 'react';
import { Popover as RACPopover, type PopoverProps as RACPopoverProps, type PopoverRenderProps } from 'react-aria-components/Popover';
import { tv } from 'tailwind-variants';
import { composeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Popover's look as a recipe (OD-1). */
export const popoverVariants = tv({
  base: [
    'rounded-base border border-border bg-overlay text-fg shadow-overlay z-layer-dropdown outline-none',
    // tw-animate-css: fade, plus a short slide away from the trigger; timed by motion tokens.
    'entering:animate-in entering:fade-in exiting:animate-out exiting:fade-out entering:animation-duration-fast exiting:animation-duration-fast entering:ease-base exiting:ease-base',
    'entering:placement-bottom:slide-in-from-top-1 entering:placement-top:slide-in-from-bottom-1 entering:placement-left:slide-in-from-right-1 entering:placement-right:slide-in-from-left-1',
  ],
});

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

export function Popover(input: PopoverProps) {
  const { unstyled, className, ...props } = useDefaults('Popover', input);
  return <RACPopover data-slot="popover" {...props} className={composeClassName<PopoverRenderProps>(className, unstyled, 'abmex-Popover', () => popoverVariants())} />;
}
