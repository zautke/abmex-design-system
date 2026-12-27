// Text: a structural atom on RAC Text. RAC patterns route their description
// and error text through TextContext slots ("description", "errorMessage");
// this Text consumes that context because it wraps RAC's. It has no behaviour,
// so it takes `as` (OD-1) to choose its element.
import type { Ref } from 'react';
import { Text as RACText, type TextProps as RACTextProps } from 'react-aria-components/Text';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Text's look as a recipe (OD-1). */
export const textVariants = tv({
  variants: {
    tone: { inherit: '', muted: 'text-fg-muted', strong: 'text-fg-strong font-medium' },
    size: { inherit: '', sm: 'text-sm', md: 'text-base', lg: 'text-lg' },
  },
  defaultVariants: { tone: 'inherit', size: 'inherit' },
});

export interface TextOwnProps extends StyleContract {
  /** @default 'inherit' */
  tone?: 'inherit' | 'muted' | 'strong';
  /** @default 'inherit' */
  size?: 'inherit' | 'sm' | 'md' | 'lg';
}

declare module '../../contract/contract' {
  interface ComponentDefaults { Text?: TextOwnProps }
}

export interface TextProps extends RACTextProps, TextOwnProps {
  /**
   * Classes added after the identity class `abmex-Text` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Text'
   */
  className?: RACTextProps['className'];
  /** The element to render (structural components only, OD-1). Passed to RAC as `elementType`; wins over it. @default 'span' */
  as?: string;
  ref?: Ref<HTMLElement>;
}

export function Text(input: TextProps) {
  const { unstyled, className, tone, size, as, elementType, ...props } = useDefaults('Text', input);
  return (
    <RACText
      data-slot="text"
      {...props}
      elementType={as ?? elementType}
      className={mergeClassName(className, unstyled, 'abmex-Text', textVariants({ tone, size }))}
    />
  );
}
