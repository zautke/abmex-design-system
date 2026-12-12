// Docgen for GridList's parts (see ./docs.ts).
import { GridList, type GridListDropIndicatorProps, type GridListHeaderProps, type GridListItemProps, type GridListLoadMoreItemProps, type GridListSectionProps } from '../../../components/GridList/GridList';
import type { Part } from './docs';

/** `GridList.Item` (RAC GridListItem): one row of a GridList, keyed by `id`, which may hold interactive children (a selection checkbox, buttons). It renders only inside a GridList, which owns selection and focus. */
export const GridListItem = GridList.Item as Part<GridListItemProps, {
  /**
   * Classes added after the identity class `abmex-GridList-Item` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-GridList-Item'
   */
  className?: GridListItemProps['className'];
}>;
/** `GridList.Section` (RAC GridListSection): a group of GridList items under a `GridList.Header`. It renders only inside a GridList. */
export const GridListSection = GridList.Section as Part<GridListSectionProps, {
  /**
   * Classes added after the identity class `abmex-GridList-Section` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-GridList-Section'
   */
  className?: GridListSectionProps['className'];
}>;
/** `GridList.Header` (RAC GridListHeader): the heading of a `GridList.Section`. It renders only inside a section. */
export const GridListHeader = GridList.Header as Part<GridListHeaderProps, {
  /**
   * Classes added after the identity class `abmex-GridList-Header` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-GridList-Header'
   */
  className?: GridListHeaderProps['className'];
}>;
/** `GridList.LoadMoreItem` (RAC GridListLoadMoreItem): the sentinel at the end of a GridList that calls `onLoadMore` as it scrolls into view, showing its children while `isLoading`. */
export const GridListLoadMoreItem = GridList.LoadMoreItem as Part<GridListLoadMoreItemProps, {
  /**
   * Classes added after the identity class `abmex-GridList-LoadMoreItem` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-GridList-LoadMoreItem'
   */
  className?: GridListLoadMoreItemProps['className'];
}>;
/**
 * `GridList.DropIndicator` (RAC DropIndicator): the line between items that shows where dragged data will
 * land. Return it from useDragAndDrop's `renderDropIndicator`, passing the `target` it is called with.
 * RAC renders it only for the current drop target, or for every position during a keyboard drag.
 */
export const DropIndicator = GridList.DropIndicator as Part<GridListDropIndicatorProps, {
  /**
   * Classes added after the identity class `abmex-GridList-DropIndicator` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-GridList-DropIndicator'
   */
  className?: GridListDropIndicatorProps['className'];
}>;
