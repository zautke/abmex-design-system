// Icon: a structural atom with no RAC counterpart. It sizes and colors an icon
// (an SVG child) and decides its semantics: with `label` it is role="img" and
// named; without, it is decorative and aria-hidden.
import type { HTMLAttributes, Ref } from 'react';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Icon's look as a recipe (OD-1). */
export const iconVariants = tv({
  base: 'inline-flex shrink-0 items-center justify-center [&>svg]:size-full',
  variants: { size: { sm: 'size-4', md: 'size-5', lg: 'size-6' } },
  defaultVariants: { size: 'md' },
});

export interface IconOwnProps extends StyleContract {
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
}

declare module '../../contract/contract' {
  interface ComponentDefaults { Icon?: IconOwnProps }
}

export interface IconProps extends HTMLAttributes<HTMLSpanElement>, IconOwnProps {
  /**
   * Classes added after the identity class `abmex-Icon` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Icon'
   */
  className?: string;
  /** Accessible name; without it the icon is decorative. */
  label?: string;
  ref?: Ref<HTMLSpanElement>;
}

export function Icon(input: IconProps) {
  const { unstyled, className, size, label, ...props } = useDefaults('Icon', input);
  return (
    <span
      data-slot="icon"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
      className={mergeClassName(className, unstyled, 'abmex-Icon', iconVariants({ size }))}
    />
  );
}
