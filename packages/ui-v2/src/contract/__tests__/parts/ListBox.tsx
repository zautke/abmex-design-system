// Docgen for ListBox's parts (see ./docs.ts).
import { ListBox, type ListBoxItemProps, type ListBoxLoadMoreItemProps, type ListBoxSectionProps } from '../../../components/ListBox/ListBox';
import type { Part } from './docs';

/**
 * `ListBox.Item` (RAC ListBoxItem): one option of a ListBox. It renders only inside a
 * ListBox, which owns selection, focus and typeahead; `id` keys it, `textValue` names it for typeahead.
 */
export const ListBoxItem = ListBox.Item as Part<ListBoxItemProps>;
/**
 * `ListBox.Section` (RAC ListBoxSection): a group of ListBox items, headed by the
 * standalone ABMEX Header. It renders only inside a ListBox.
 */
export const ListBoxSection = ListBox.Section as Part<ListBoxSectionProps>;
/**
 * `ListBox.LoadMoreItem` (RAC ListBoxLoadMoreItem): the sentinel at the end of a ListBox
 * that calls `onLoadMore` when it scrolls into view, showing its children while `isLoading`.
 */
export const ListBoxLoadMoreItem = ListBox.LoadMoreItem as Part<ListBoxLoadMoreItemProps>;
