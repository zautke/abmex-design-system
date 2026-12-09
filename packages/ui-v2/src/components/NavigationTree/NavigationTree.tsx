// NavigationTree: an atom with dot parts on RAC NavigationTree (nested links).
// RAC owns expansion, the current page and keyboard navigation, and gives each
// item's ABMEX Link its state through LinkContext. Pattern-only RAC pieces are
// dot parts (CCC-6): Item, Section, Header; ItemContent is RAC's
// NavigationTreeItemContent unchanged.
import type { ReactElement, Ref } from 'react';
import {
  NavigationTree as RACNavigationTree,
  NavigationTreeHeader as RACNavigationTreeHeader,
  NavigationTreeItem as RACNavigationTreeItem,
  NavigationTreeItemContent as RACNavigationTreeItemContent,
  NavigationTreeSection as RACNavigationTreeSection,
  type NavigationTreeHeaderProps,
  type NavigationTreeItemContentProps,
  type NavigationTreeItemProps as RACNavigationTreeItemProps,
  type NavigationTreeProps as RACNavigationTreeProps,
  type NavigationTreeRenderProps,
  type NavigationTreeSectionProps,
} from 'react-aria-components/NavigationTree';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** NavigationTree's look as a recipe, one function per part (OD-1). */
export const navigationTreeVariants = tv({
  slots: {
    root: 'flex flex-col gap-0.5 text-sm outline-none',
    item: 'rounded-base ps-[calc((var(--tree-item-level,1)-1)*1rem)] outline-none data-focus-visible:outline-solid data-focus-visible:outline-focus',
    section: 'flex flex-col gap-0.5',
    header: 'px-2 pt-2 pb-1 font-medium text-fg-muted',
  },
});
const styles = navigationTreeVariants();

export type NavigationTreeOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { NavigationTree?: NavigationTreeOwnProps }
}

export interface NavigationTreeProps<T = object> extends RACNavigationTreeProps<T>, NavigationTreeOwnProps {
  /**
   * Classes added after the identity class `abmex-NavigationTree` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-NavigationTree'
   */
  className?: RACNavigationTreeProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface NavigationTreeItemProps<T extends object = object> extends RACNavigationTreeItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export type { NavigationTreeItemContentProps, NavigationTreeSectionProps, NavigationTreeHeaderProps };

const [Scope, usePart] = createCompoundContext<StyleContract>('NavigationTree');

function Root<T>(input: NavigationTreeProps<T>) {
  const { unstyled, className, ...props } = useDefaults('NavigationTree', input);
  return (
    <Scope value={{ unstyled }}>
      <RACNavigationTree<T> data-slot="navigation-tree" {...props} className={composeClassName<NavigationTreeRenderProps>(className, unstyled, 'abmex-NavigationTree', () => styles.root())} />
    </Scope>
  );
}

/** `NavigationTree` (root) with `.Item`, `.ItemContent`, `.Section`, `.Header`. Put an ABMEX Link in each item. */
export const NavigationTree = Object.assign(Root, {
  Item: partOf<NavigationTreeItemProps>(usePart, 'NavigationTree', 'Item', RACNavigationTreeItem, { rac: true, defaults: styles.item() }) as <T extends object>(props: NavigationTreeItemProps<T>) => ReactElement,
  /** RAC's NavigationTreeItemContent, unchanged. */
  ItemContent: RACNavigationTreeItemContent,
  Section: partOf<NavigationTreeSectionProps<object>>(usePart, 'NavigationTree', 'Section', RACNavigationTreeSection as never, { rac: true, defaults: styles.section() }) as <T extends object>(props: NavigationTreeSectionProps<T>) => ReactElement,
  Header: partOf<NavigationTreeHeaderProps>(usePart, 'NavigationTree', 'Header', RACNavigationTreeHeader as never, { rac: true, defaults: styles.header() }),
});
