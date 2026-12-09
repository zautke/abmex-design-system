// Heading: an atom on RAC Heading. RAC patterns (Dialog's "title" slot,
// Disclosure) give it ids and levels through HeadingContext; this Heading
// consumes that context because it wraps RAC's. `level` is RAC's element choice.
import type { Ref } from 'react';
import { Heading as RACHeading, type HeadingProps as RACHeadingProps } from 'react-aria-components/Heading';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Heading's look as a recipe (OD-1). */
export const headingVariants = tv({
  base: 'm-0 font-display text-fg-strong',
  variants: { size: { sm: 'text-sm', md: 'text-base', lg: 'text-lg', xl: 'text-xl' } },
  defaultVariants: { size: 'md' },
});

export interface HeadingOwnProps extends StyleContract {
  /** Visual size, independent of `level`. @default 'md' */
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

declare module '../../contract/contract' {
  interface ComponentDefaults { Heading?: HeadingOwnProps }
}

export interface HeadingProps extends RACHeadingProps, HeadingOwnProps {
  /**
   * Classes added after the identity class `abmex-Heading` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Heading'
   */
  className?: RACHeadingProps['className'];
  ref?: Ref<HTMLHeadingElement>;
}

export function Heading(input: HeadingProps) {
  const { unstyled, className, size, ...props } = useDefaults('Heading', input);
  return <RACHeading data-slot="heading" {...props} className={mergeClassName(className, unstyled, 'abmex-Heading', headingVariants({ size }))} />;
}
