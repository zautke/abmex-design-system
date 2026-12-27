// Button: an atom wrapping RAC Button. Every RAC prop passes through unchanged
// (isDisabled, isPending, onPress, slot, render, className and style as
// RAC's string-or-function forms, children as a render function), so RAC's
// ButtonContext reaches it: a compound that provides ButtonContext slots
// (Disclosure's "trigger", for example) can use this Button as that part.
import type { Ref } from 'react';
import { Button as RACButton, type ButtonProps as RACButtonProps, type ButtonRenderProps } from 'react-aria-components/Button';
import { tv } from 'tailwind-variants';
import { composeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Button's look as a recipe: put it on any element (OD-1). Carries no behaviour and no identity class. */
export const buttonVariants = tv({
  base: [
    'inline-flex items-center justify-center gap-2 rounded-base font-medium select-none cursor-default',
    'transition-colors duration-fast',
    'disabled:opacity-disabled pending:opacity-muted',
  ],
  variants: {
    variant: {
      solid: 'bg-primary text-primary-fg hover:bg-primary-hover pressed:bg-primary-hover',
      outline: 'border border-border text-fg hover:bg-surface-2 pressed:bg-surface-3',
      ghost: 'text-fg hover:bg-surface-2 pressed:bg-surface-3',
      danger: 'bg-danger text-danger-fg hover:bg-danger-hover pressed:bg-danger-hover',
    },
    size: {
      sm: 'h-7 px-2 text-sm',
      md: 'h-8 px-3 text-sm',
      lg: 'h-10 px-4 text-base',
    },
  },
  defaultVariants: { variant: 'solid', size: 'md' },
});

/** The props ABMEX adds to RAC Button. All of them can be set by ComponentDefaultsProvider. */
export interface ButtonOwnProps extends StyleContract {
  /** @default 'solid' */
  variant?: 'solid' | 'outline' | 'ghost' | 'danger';
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
}

declare module '../../contract/contract' {
  interface ComponentDefaults { Button?: ButtonOwnProps }
}

export interface ButtonProps extends RACButtonProps, ButtonOwnProps {
  /**
   * Classes added after the identity class `abmex-Button` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Button'
   */
  className?: RACButtonProps['className'];
  /** Reaches the `<button>` element (an atom's root is its focusable element, CF-12). */
  ref?: Ref<HTMLButtonElement>;
}

export function Button(input: ButtonProps) {
  const { variant, size, unstyled, className, ...props } = useDefaults('Button', input);
  return (
    <RACButton
      data-slot="button"
      {...props}
      className={composeClassName<ButtonRenderProps>(className, unstyled, 'abmex-Button', () => buttonVariants({ variant, size }))}
    />
  );
}
