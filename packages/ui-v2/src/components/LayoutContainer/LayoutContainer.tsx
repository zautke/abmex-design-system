// LayoutContainer: a structural atom with no RAC counterpart: a flex or grid
// container whose gaps come from the spacing scale. It has no behaviour, so it
// takes `as` (OD-1) to choose its element (section, nav, ul…).
import { createElement, type HTMLAttributes, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** LayoutContainer's look as a recipe (OD-1). */
export const layoutContainerVariants = tv({
  base: 'min-w-0',
  variants: {
    display: { flex: 'flex', grid: 'grid', block: 'block' },
    direction: { row: 'flex-row', column: 'flex-col' },
    gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-8' },
    align: { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch' },
    justify: { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' },
    wrap: { true: 'flex-wrap', false: '' },
  },
  defaultVariants: { display: 'flex', direction: 'column', gap: 'md', wrap: false },
});

export interface LayoutContainerOwnProps extends StyleContract {
  /** @default 'flex' */
  display?: 'flex' | 'grid' | 'block';
  /** @default 'column' */
  direction?: 'row' | 'column';
  /** Spacing-scale gap. @default 'md' */
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between';
  /** @default false */
  wrap?: boolean;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { LayoutContainer?: LayoutContainerOwnProps }
}

export interface LayoutContainerProps extends HTMLAttributes<HTMLElement>, LayoutContainerOwnProps {
  /**
   * Classes added after the identity class `abmex-LayoutContainer` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-LayoutContainer'
   */
  className?: string;
  /** The element to render (structural components only, OD-1). @default 'div' */
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'main' | 'nav' | 'ul' | 'ol' | 'li' | 'form' | 'fieldset';
  ref?: Ref<HTMLElement>;
}

export function LayoutContainer(input: LayoutContainerProps) {
  const { unstyled, className, as = 'div', display, direction, gap, align, justify, wrap, ...props } = useDefaults('LayoutContainer', input);
  return createElement(as, {
    'data-slot': 'layout-container',
    ...props,
    className: mergeClassName(className, unstyled, 'abmex-LayoutContainer', layoutContainerVariants({ display, direction, gap, align, justify, wrap })),
  });
}
