import type { ElementType } from 'react';
import { useComponentProps, useRoot } from './contract';
import type { ComponentDefaultOptions, PartAppearance, PrimitiveComponent, PrimitiveProps, PrimitiveState, RenderProps } from './contract';
import { cn } from '../../utils/cn';

export interface IconState extends PrimitiveState { size: 'sm' | 'md' | 'lg' }
export interface IconOwnProps extends PartAppearance<IconState> {
  label?: string;
  /** Draws a stroked 24x24 path when no children are given. Changing it morphs between paths of compatible shape (see `iconPaths`). */
  path?: string;
  options?: ComponentDefaultOptions['Icon'];
}
export type IconProps<C extends ElementType = 'span'> = PrimitiveProps<C, IconOwnProps, IconState>;
export const ICON_DEFAULTS = { size: 'md' } as const;
export const Icon: PrimitiveComponent<'span', IconOwnProps, IconState> = (input: IconProps) => {
  const { options, label, path, ...props } = useComponentProps('Icon', input);
  const state = { ...ICON_DEFAULTS, ...options, unstyled: props.unstyled ?? false };
  const root = useRoot(props as RenderProps, state, 'span', {
    className: cn(!state.unstyled && ['inline-flex shrink-0 items-center justify-center [&>svg]:size-full', { sm: 'size-4', md: 'size-5', lg: 'size-6' }[state.size]]),
    'aria-label': label,
  });
  const named = Boolean(root.props['aria-label'] || root.props['aria-labelledby']);
  root.props.role ??= named ? 'img' : undefined;
  root.props['aria-hidden'] ??= named ? undefined : true;
  if (path !== undefined && root.props.children == null) root.props.children = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" data-slot="icon-svg">
      <path d={path} className="motion-safe:[transition:d_var(--toggle-duration)_var(--ease)]" />
    </svg>
  );
  return root.render();
};

/**
 * Two-state path pairs drawn on a 24x24 grid, for `<Icon path={open ? p.open : p.closed} />`.
 * The menu, chevron and arrow pairs have matching commands, so browsers that animate the CSS `d` property
 * morph between them; the theme pair (sun, moon) swaps without morphing. The menu "open" cross repeats
 * its first stroke so it has as many strokes as the three-line "closed" icon.
 */
export const iconPaths = {
  menu: { open: 'M6 6 L18 18 M6 18 L18 6 M6 6 L18 18', closed: 'M3 12 L21 12 M3 6 L21 6 M3 18 L21 18' },
  chevron: { open: 'M15 6 L9 12 L15 18', closed: 'M9 6 L15 12 L9 18' },
  arrow: { open: 'M19 12 L5 12 M5 12 L12 5 M5 12 L12 19', closed: 'M5 12 L19 12 M19 12 L12 5 M19 12 L12 19' },
  theme: {
    open: 'M12 3 L12 3 M12 21 L12 21 M4.22 4.22 L4.22 4.22 M19.78 19.78 L19.78 19.78 M1 12 L1 12 M23 12 L23 12 M4.22 19.78 L4.22 19.78 M19.78 4.22 L19.78 4.22 M12 7 A5 5 0 1 1 12 17 A5 5 0 1 1 12 7',
    closed: 'M21 12.79 A9 9 0 1 1 11.21 3 A7 7 0 0 0 21 12.79 Z',
  },
} as const;
