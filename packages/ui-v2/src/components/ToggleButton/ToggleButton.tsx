// ToggleButton: an atom on RAC ToggleButton. RAC owns the pressed state (aria-pressed) and its keyboard behaviour; inside a ToggleButtonGroup, RAC's ToggleButtonContext reaches it. Its look extends Button's recipe.
import type { Ref } from 'react';
import { ToggleButton as RACToggleButton, type ToggleButtonProps as RACToggleButtonProps } from 'react-aria-components/ToggleButton';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';
import { buttonVariants } from '../Button/Button';

/** ToggleButton's look as a recipe (OD-1). */
export const toggleButtonVariants = tv({ extend: buttonVariants, base: 'data-selected:bg-primary-soft data-selected:text-primary-soft-fg', defaultVariants: { variant: 'outline', size: 'md' } });

export interface ToggleButtonOwnProps extends StyleContract {
  /** @default 'outline' */
  variant?: 'solid' | 'outline' | 'ghost';
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
}

declare module '../../contract/contract' {
  interface ComponentDefaults { ToggleButton?: ToggleButtonOwnProps }
}

export interface ToggleButtonProps extends RACToggleButtonProps, ToggleButtonOwnProps {
  /**
   * Classes added after the identity class `abmex-ToggleButton` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ToggleButton'
   */
  className?: RACToggleButtonProps['className'];
  ref?: Ref<HTMLButtonElement>;
}

export const ToggleButton = atomOf<ToggleButtonProps, Pick<ToggleButtonOwnProps, 'variant' | 'size'>>('ToggleButton', RACToggleButton, (own) => toggleButtonVariants(own), ["variant", "size"]);
