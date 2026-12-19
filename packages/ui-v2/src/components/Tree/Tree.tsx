// Tree: a compound on RAC Tree. RAC owns the hierarchical collection,
// expansion, selection, keyboard navigation (arrows expand and collapse) and
// drag and drop. Pattern-only RAC pieces are dot parts (CCC-6): Item
// (TreeItem), Section (TreeSection), Header (TreeHeader); ItemContent is RAC's
// TreeItemContent unchanged, because it renders no element. The expand button is the ABMEX Button in RAC's "chevron" slot,
// so Tree is a compound (CCC-2).
import type { ReactElement, Ref } from 'react';
import {
  Tree as RACTree,
  TreeHeader as RACTreeHeader,
  TreeItem as RACTreeItem,
  TreeItemContent as RACTreeItemContent,
  TreeSection as RACTreeSection,
  type TreeHeaderProps as RACTreeHeaderProps,
  type TreeItemContentProps as RACTreeItemContentProps,
  type TreeItemProps as RACTreeItemProps,
  type TreeProps as RACTreeProps,
  type TreeRenderProps,
  type TreeSectionProps as RACTreeSectionProps,
  TreeLoadMoreItem as RACTreeLoadMoreItem,
  type TreeLoadMoreItemProps as RACTreeLoadMoreItemProps,
} from 'react-aria-components/Tree';
import { DropIndicator as RACDropIndicator, type DropIndicatorProps as RACDropIndicatorProps } from 'react-aria-components/useDragAndDrop';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, useIsVirtualized, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { listBoxVariants } from '../ListBox/ListBox';

/** Tree's look as a recipe, one function per part (OD-1); rows look like ListBox items, indented by level. */
export const treeVariants = tv({
  extend: listBoxVariants,
  slots: {
    loadMoreItem: 'flex items-center justify-center py-2 text-sm text-fg-muted',
    item: 'ps-[calc(var(--tree-item-level,1)*1rem)]',
    header: 'px-2 pt-2 pb-1 text-sm font-medium text-fg-muted',
    chevron: 'h-6 w-6 px-0 transition-transform duration-fast in-expanded:rotate-90',
  },
});
const styles = treeVariants();

export type TreeOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Tree?: TreeOwnProps }
}

export interface TreeProps<T = object> extends RACTreeProps<T>, TreeOwnProps {
  /**
   * Classes added after the identity class `abmex-Tree` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Tree'
   */
  className?: RACTreeProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface TreeItemProps<T = object> extends RACTreeItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TreeItemContentProps extends RACTreeItemContentProps {
  /** RAC types the ref as `Element`: TreeItemContent renders no element of its own. */
  ref?: Ref<Element>;
}
export interface TreeSectionProps<T = object> extends RACTreeSectionProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TreeHeaderProps extends RACTreeHeaderProps {
  ref?: Ref<HTMLDivElement>;
}
export type TreeChevronProps = ButtonProps;

export interface TreeLoadMoreItemProps extends RACTreeLoadMoreItemProps {
  ref?: Ref<HTMLDivElement>;
}

export interface TreeDropIndicatorProps extends RACDropIndicatorProps {
  ref?: Ref<HTMLElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Tree');

function Root<T>(input: TreeProps<T>) {
  const { unstyled, className, ...props } = useDefaults('Tree', input);
  const virtualized = useIsVirtualized();
  return (
    <Scope value={{ unstyled }}>
      <RACTree data-slot="tree" {...props} className={composeClassName<TreeRenderProps>(className, unstyled, 'abmex-Tree', () => styles.root({ virtualized }))} />
    </Scope>
  );
}

/** `Tree` (root) with `.Item`, `.ItemContent`, `.Chevron`, `.Section`, `.Header`. */
export const Tree = Object.assign(Root, {
  Item: partOf<TreeItemProps>(usePart, 'Tree', 'Item', RACTreeItem, { rac: true, defaults: styles.item() }) as <T>(props: TreeItemProps<T>) => ReactElement,
  /** RAC's TreeItemContent, unchanged: it renders no element of its own (contract section 5). */
  ItemContent: RACTreeItemContent as (props: TreeItemContentProps) => ReactElement,
  Chevron: partOf<TreeChevronProps>(usePart, 'Tree', 'Chevron', Button as (props: TreeChevronProps) => ReactElement, {
    slot: 'chevron',
    preset: { variant: 'ghost', size: 'sm' },
    defaults: styles.chevron(),
  }),
  Section: partOf<TreeSectionProps>(usePart, 'Tree', 'Section', RACTreeSection, { rac: true, defaults: styles.section() }) as <T>(props: TreeSectionProps<T>) => ReactElement,
  Header: partOf<TreeHeaderProps>(usePart, 'Tree', 'Header', RACTreeHeader, { rac: true, defaults: styles.header() }),
  /** RAC's TreeLoadMoreItem: the sentinel that loads more items, showing its children while loading. */
  LoadMoreItem: partOf<TreeLoadMoreItemProps>(usePart, 'Tree', 'LoadMoreItem', RACTreeLoadMoreItem, { rac: true, defaults: styles.loadMoreItem() }) as (props: TreeLoadMoreItemProps) => ReactElement,
  /** RAC's DropIndicator: where dragged items will land. Return it from useDragAndDrop's `renderDropIndicator`. */
  DropIndicator: partOf<TreeDropIndicatorProps>(usePart, 'Tree', 'DropIndicator', RACDropIndicator, { rac: true, element: 'div', defaults: styles.dropIndicator() }) as (props: TreeDropIndicatorProps) => ReactElement,
});
