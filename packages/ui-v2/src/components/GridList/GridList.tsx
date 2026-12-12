// GridList: an atom with dot parts on RAC GridList, an interactive list whose
// items may hold buttons, checkboxes and links. RAC owns the collection,
// selection, keyboard grid navigation and drag and drop. Parts wrap RAC's
// pattern-only pieces directly (CCC-6): Item (GridListItem), Section
// (GridListSection), Header (GridListHeader). Inside an item, the ABMEX
// Checkbox with slot="selection" and the ABMEX Button with slot="drag" pick up
// RAC's item contexts (CCC-7).
import type { ReactElement, Ref } from 'react';
import {
  GridList as RACGridList,
  GridListHeader as RACGridListHeader,
  GridListItem as RACGridListItem,
  GridListSection as RACGridListSection,
  type GridListHeaderProps as RACGridListHeaderProps,
  type GridListItemProps as RACGridListItemProps,
  type GridListProps as RACGridListProps,
  type GridListRenderProps,
  type GridListSectionProps as RACGridListSectionProps,
  GridListLoadMoreItem as RACGridListLoadMoreItem,
  type GridListLoadMoreItemProps as RACGridListLoadMoreItemProps,
} from 'react-aria-components/GridList';
import { DropIndicator as RACDropIndicator, type DropIndicatorProps as RACDropIndicatorProps } from 'react-aria-components/useDragAndDrop';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { listBoxVariants } from '../ListBox/ListBox';

/** GridList's look as a recipe, one function per part (OD-1); rows look like ListBox items. */
export const gridListVariants = tv({
  extend: listBoxVariants,
  slots: {
    loadMoreItem: 'flex items-center justify-center py-2 text-sm text-fg-muted', header: 'px-2 pt-2 pb-1 text-sm font-medium text-fg-muted', item: 'dragging:opacity-muted' },
});
const styles = gridListVariants();

export type GridListOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { GridList?: GridListOwnProps }
}

export interface GridListProps<T extends object = object> extends RACGridListProps<T>, GridListOwnProps {
  /**
   * Classes added after the identity class `abmex-GridList` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-GridList'
   */
  className?: RACGridListProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface GridListItemProps<T extends object = object> extends RACGridListItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface GridListSectionProps<T extends object = object> extends RACGridListSectionProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface GridListHeaderProps extends RACGridListHeaderProps {
  ref?: Ref<HTMLDivElement>;
}

export interface GridListLoadMoreItemProps extends RACGridListLoadMoreItemProps {
  ref?: Ref<HTMLDivElement>;
}

export interface GridListDropIndicatorProps extends RACDropIndicatorProps {
  ref?: Ref<HTMLElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('GridList');

function Root<T extends object>(input: GridListProps<T>) {
  const { unstyled, className, ...props } = useDefaults('GridList', input);
  return (
    <Scope value={{ unstyled }}>
      <RACGridList data-slot="grid-list" {...props} className={composeClassName<GridListRenderProps>(className, unstyled, 'abmex-GridList', () => styles.root())} />
    </Scope>
  );
}

/** `GridList` (root) with `.Item`, `.Section`, `.Header`. Collection parts keep RAC's item type parameter. */
export const GridList = Object.assign(Root, {
  Item: partOf<GridListItemProps>(usePart, 'GridList', 'Item', RACGridListItem, { rac: true, defaults: styles.item() }) as <T extends object>(props: GridListItemProps<T>) => ReactElement,
  Section: partOf<GridListSectionProps>(usePart, 'GridList', 'Section', RACGridListSection, { rac: true, defaults: styles.section() }) as <T extends object>(props: GridListSectionProps<T>) => ReactElement,
  Header: partOf<GridListHeaderProps>(usePart, 'GridList', 'Header', RACGridListHeader, { rac: true, defaults: styles.header() }),
  /** RAC's GridListLoadMoreItem: the sentinel that loads more items, showing its children while loading. */
  LoadMoreItem: partOf<GridListLoadMoreItemProps>(usePart, 'GridList', 'LoadMoreItem', RACGridListLoadMoreItem, { rac: true, defaults: styles.loadMoreItem() }) as (props: GridListLoadMoreItemProps) => ReactElement,
  /** RAC's DropIndicator: where dragged items will land. Return it from useDragAndDrop's `renderDropIndicator`. */
  DropIndicator: partOf<GridListDropIndicatorProps>(usePart, 'GridList', 'DropIndicator', RACDropIndicator, { rac: true, element: 'div', defaults: styles.dropIndicator() }) as (props: GridListDropIndicatorProps) => ReactElement,
});
