// Docgen for ListBox's parts (see ./docs.ts).
import { ListBox, type ListBoxDropIndicatorProps, type ListBoxItemProps, type ListBoxLoadMoreItemProps, type ListBoxSectionProps } from '../../../components/ListBox/ListBox';
import type { Part } from './docs';

/**
 * `ListBox.Item` (RAC ListBoxItem): one option of a ListBox. It renders only inside a
 * ListBox, which owns selection, focus and typeahead; `id` keys it, `textValue` names it for typeahead.
 */
export const ListBoxItem = ListBox.Item as Part<ListBoxItemProps, {
  /**
   * Classes added after the identity class `abmex-ListBox-Item` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ListBox-Item'
   */
  className?: ListBoxItemProps['className'];
}>;
/**
 * `ListBox.Section` (RAC ListBoxSection): a group of ListBox items, headed by the
 * standalone ABMEX Header. It renders only inside a ListBox.
 */
export const ListBoxSection = ListBox.Section as Part<ListBoxSectionProps, {
  /**
   * Classes added after the identity class `abmex-ListBox-Section` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ListBox-Section'
   */
  className?: ListBoxSectionProps['className'];
}>;
/**
 * `ListBox.LoadMoreItem` (RAC ListBoxLoadMoreItem): the sentinel at the end of a ListBox
 * that calls `onLoadMore` when it scrolls into view, showing its children while `isLoading`.
 */
export const ListBoxLoadMoreItem = ListBox.LoadMoreItem as Part<ListBoxLoadMoreItemProps, {
  /**
   * Classes added after the identity class `abmex-ListBox-LoadMoreItem` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ListBox-LoadMoreItem'
   */
  className?: ListBoxLoadMoreItemProps['className'];
}>;
/**
 * `ListBox.DropIndicator` (RAC DropIndicator): the line between items that shows where dragged data will
 * land. Return it from useDragAndDrop's `renderDropIndicator`, passing the `target` it is called with.
 * RAC renders it only for the current drop target, or for every position during a keyboard drag.
 */
export const DropIndicator = ListBox.DropIndicator as Part<ListBoxDropIndicatorProps, {
  /**
   * Classes added after the identity class `abmex-ListBox-DropIndicator` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ListBox-DropIndicator'
   */
  className?: ListBoxDropIndicatorProps['className'];
}>;
