// Docgen for GridList's parts (see ./docs.ts).
import { GridList, type GridListHeaderProps, type GridListItemProps, type GridListLoadMoreItemProps, type GridListSectionProps } from '../../../components/GridList/GridList';
import type { Part } from './docs';

/** `GridList.Item` (RAC GridListItem): one row of a GridList, keyed by `id`, which may hold interactive children (a selection checkbox, buttons). It renders only inside a GridList, which owns selection and focus. */
export const GridListItem = GridList.Item as Part<GridListItemProps>;
/** `GridList.Section` (RAC GridListSection): a group of GridList items under a `GridList.Header`. It renders only inside a GridList. */
export const GridListSection = GridList.Section as Part<GridListSectionProps>;
/** `GridList.Header` (RAC GridListHeader): the heading of a `GridList.Section`. It renders only inside a section. */
export const GridListHeader = GridList.Header as Part<GridListHeaderProps>;
/** `GridList.LoadMoreItem` (RAC GridListLoadMoreItem): the sentinel at the end of a GridList that calls `onLoadMore` as it scrolls into view, showing its children while `isLoading`. */
export const GridListLoadMoreItem = GridList.LoadMoreItem as Part<GridListLoadMoreItemProps>;
