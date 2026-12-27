// LayoutContainer: a structural atom with no RAC counterpart: a flex or grid
// container whose gaps come from the spacing scale. It has no behaviour, so it
// takes `as` (OD-1) to choose its element (section, nav, ul…).
import { createElement, type CSSProperties, type HTMLAttributes, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** LayoutContainer's look as a recipe (OD-1). */
export const layoutContainerVariants = tv({
  base: 'min-w-0',
  variants: {
    display: {
      flex: 'flex',
      grid: 'grid',
      block: 'block',
      // Two columns of half the threshold fit exactly from the threshold on, so the container's own width decides, with
      // no query and no wrapper. auto-fit drops the track of a hidden pane; the rows share the given height equally.
      split: [
        'grid min-h-0 auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,calc((var(--split-at)-var(--split-gap))/2)),1fr))]',
        '*:min-h-0 *:min-w-0 *:overflow-auto',
      ],
    },
    direction: { row: 'flex-row', column: 'flex-col' },
    gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-8' },
    align: { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch' },
    justify: { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' },
    wrap: { true: 'flex-wrap', false: '' },
  },
  defaultVariants: { display: 'flex', direction: 'column', gap: 'md', wrap: false },
});

export interface LayoutContainerOwnProps extends StyleContract {
  /**
   * `split` arranges two panes: side by side when the container is at least `splitAt` wide, stacked below that.
   * They share its size equally and each scrolls by itself, so give the container a height. Hide a pane
   * (`hidden`) and the other fills the layout; neither is remounted. Give each pane a name and `tabIndex={0}`
   * unless it holds something focusable, so the keyboard can scroll it.
   * @default 'flex'
   */
  display?: 'flex' | 'grid' | 'block' | 'split';
  /** The container width from which `display="split"` puts its panes side by side: a CSS length in rem. @default '45rem' */
  splitAt?: string;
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

/** The spacing steps of `gap`, which the split threshold has to count. */
const GAP_STEPS = { none: 0, xs: 1, sm: 2, md: 4, lg: 6, xl: 8 } as const;

export function LayoutContainer(input: LayoutContainerProps) {
  const { unstyled, className, as = 'div', display, direction, gap, align, justify, wrap, splitAt = '45rem', ...props } = useDefaults('LayoutContainer', input);
  return createElement(as, {
    'data-slot': 'layout-container',
    ...props,
    ...(display === 'split' && {
      style: { '--split-at': splitAt, '--split-gap': `calc(var(--spacing) * ${GAP_STEPS[gap ?? 'md']})`, ...props.style } as CSSProperties,
    }),
    className: mergeClassName(className, unstyled, 'abmex-LayoutContainer', layoutContainerVariants({ display, direction, gap, align, justify, wrap })),
  });
}
