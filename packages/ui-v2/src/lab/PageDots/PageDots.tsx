// PageDots (lab): a standalone controlled page selector: one dot per page, the
// current one selected. A compound on the ABMEX ToggleButtonGroup (RAC), which
// supplies single selection, roving focus and arrow keys. It works with any
// paged view (gallery, slideshow, CardStack) through count, index and
// onIndexChange.
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { ToggleButton } from '../../components/ToggleButton/ToggleButton';
import { ToggleButtonGroup, type ToggleButtonGroupProps } from '../../components/ToggleButtonGroup/ToggleButtonGroup';

/** PageDots' look as a recipe, one function per part (OD-1). The dot is a 24 by 24 pixel target around a small mark. */
export const pageDotsVariants = tv({
  slots: {
    root: 'inline-flex items-center gap-0',
    dot: [
      'grid size-6 place-items-center rounded-full outline-offset-0',
      'after:size-2 after:rounded-full after:bg-border-strong after:transition-[background-color,scale] after:duration-fast',
      'hover:after:bg-fg-muted selected:after:scale-125 selected:after:bg-primary',
    ],
  },
});
const styles = pageDotsVariants();

export type PageDotsOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { PageDots?: PageDotsOwnProps }
}

export interface PageDotsProps extends Omit<ToggleButtonGroupProps, 'children' | 'className' | 'selectionMode' | 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange' | 'disallowEmptySelection'>, PageDotsOwnProps {
  /** Classes added after the identity class `abmex-PageDots` and the default classes (dropped by `unstyled`). */
  className?: string;
  /** Number of pages. */
  count: number;
  /** The current page, from 0. */
  index: number;
  onIndexChange?: (index: number) => void;
  /** Accessible name of one dot. @default (index) => `Go to page ${index + 1}` */
  dotLabel?: (index: number, count: number) => string;
  /** Classes for every dot, merged after the defaults. */
  dotClassName?: string;
}

export function PageDots(input: PageDotsProps) {
  const { count, index, onIndexChange, dotLabel = (i: number) => `Go to page ${i + 1}`, dotClassName, unstyled, className, ...props } = useDefaults('PageDots', input);
  return (
    <ToggleButtonGroup
      aria-label="Pages"
      {...props}
      data-slot="page-dots"
      unstyled
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[index]}
      onSelectionChange={(keys) => { for (const key of keys) onIndexChange?.(Number(key)); }}
      className={cn('abmex-PageDots', !unstyled && styles.root(), className)}
    >
      {Array.from({ length: count }, (_, i) => (
        <ToggleButton key={i} id={i} unstyled data-slot="page-dots-dot" aria-label={dotLabel(i, count)} className={cn('abmex-PageDots-Dot', !unstyled && styles.dot(), dotClassName)} />
      ))}
    </ToggleButtonGroup>
  );
}
