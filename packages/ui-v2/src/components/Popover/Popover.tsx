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
    'data-entering:animate-fade-in data-exiting:animate-fade-out',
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
