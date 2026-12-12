// Docgen for Tree's parts (see ./docs.ts).
import {
  Tree,
  type TreeDropIndicatorProps,
  type TreeChevronProps,
  type TreeHeaderProps,
  type TreeItemContentProps,
  type TreeItemProps,
  type TreeLoadMoreItemProps,
  type TreeSectionProps,
} from '../../../components/Tree/Tree';
import type { Part } from './docs';

/** `Tree.Item` (RAC TreeItem): one node of a Tree, keyed by `id`; nested items are its children. It renders only inside a Tree, which owns expansion, selection and focus. */
export const TreeItem = Tree.Item as Part<TreeItemProps>;
/** `Tree.ItemContent` (RAC TreeItemContent, unchanged: it renders no element): the visible row of a `Tree.Item`; a function child gets the item's state (`hasChildItems`, `isExpanded`). It renders only inside a Tree.Item. */
export const TreeItemContent = Tree.ItemContent as Part<TreeItemContentProps>;
/** `Tree.Chevron` (the ABMEX Button in RAC's `chevron` slot): the expand and collapse button of a `Tree.Item` with children, named by `aria-label`. It renders only inside `Tree.ItemContent`. */
export const TreeChevron = Tree.Chevron as Part<TreeChevronProps>;
/** `Tree.Section` (RAC TreeSection): a group of top-level Tree items under a `Tree.Header`. It renders only inside a Tree. */
export const TreeSection = Tree.Section as Part<TreeSectionProps>;
/** `Tree.Header` (RAC TreeHeader): the heading of a `Tree.Section`. It renders only inside a section. */
export const TreeHeader = Tree.Header as Part<TreeHeaderProps>;
/** `Tree.LoadMoreItem` (RAC TreeLoadMoreItem): the sentinel at the end of a Tree (or of an item's children) that calls `onLoadMore` as it scrolls into view, showing its children while `isLoading`. */
export const TreeLoadMoreItem = Tree.LoadMoreItem as Part<TreeLoadMoreItemProps>;
/**
 * `Tree.DropIndicator` (RAC DropIndicator): the line between items that shows where dragged data will
 * land. Return it from useDragAndDrop's `renderDropIndicator`, passing the `target` it is called with.
 * RAC renders it only for the current drop target, or for every position during a keyboard drag.
 */
export const DropIndicator = Tree.DropIndicator as Part<TreeDropIndicatorProps>;
