// IconButton: a compound with no RAC counterpart of its own: the ABMEX Button
// (RAC Button) holding the ABMEX Icon, square, named by `label` (required,
// because an icon has no text). Every Button prop passes through.
import type { ReactNode } from 'react';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { Icon } from '../Icon/Icon';

/** IconButton's look as a recipe (OD-1): Button's, square. */
export const iconButtonVariants = tv({
  base: 'aspect-square px-0',
  variants: { size: { sm: 'h-7', md: 'h-8', lg: 'h-10' } },
  defaultVariants: { size: 'md' },
});

export type IconButtonOwnProps = StyleContract & Pick<ButtonProps, 'variant' | 'size'>;

declare module '../../contract/contract' {
  interface ComponentDefaults { IconButton?: IconButtonOwnProps }
}

export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'aria-label'> {
  /**
   * Classes added after the identity class `abmex-IconButton` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-IconButton'
   */
  className?: ButtonProps['className'];
  /** The accessible name. */
  label: string;
  /** The icon (an SVG element). */
  icon: ReactNode;
}

export function IconButton(input: IconButtonProps) {
  const { label, icon, className, variant = 'ghost', size, unstyled, ...props } = useDefaults('IconButton', input);
  return (
    <Button
      data-slot="icon-button"
      aria-label={label}
      variant={variant}
      size={size}
      unstyled={unstyled}
      {...props}
      className={(state) => cn('abmex-IconButton', !unstyled && iconButtonVariants({ size }), typeof className === 'function' ? className(state) : className)}
    >
      <Icon size={size === 'lg' ? 'md' : 'sm'} unstyled={unstyled}>{icon}</Icon>
    </Button>
  );
}
