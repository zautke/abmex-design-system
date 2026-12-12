// Docgen for Table's parts (see ./docs.ts).
import {
  Table,
  type TableDropIndicatorProps,
  type TableBodyProps,
  type TableCellProps,
  type TableColumnProps,
  type TableColumnResizerProps,
  type TableFooterProps,
  type TableHeaderProps,
  type TableLoadMoreItemProps,
  type TableRowProps,
} from '../../../components/Table/Table';
import type { Part } from './docs';

/** `Table.Header` (RAC TableHeader): the header row of a Table, holding its `Table.Column`s. It renders only inside a Table. */
export const TableHeader = Table.Header as Part<TableHeaderProps, {
  /**
   * Classes added after the identity class `abmex-Table-Header` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-Header'
   */
  className?: TableHeaderProps['className'];
}>;
/**
 * `Table.Column` (RAC Column): one column header of a Table. It renders only inside `Table.Header`;
 * `isRowHeader` makes its cells label their rows, `allowsSorting` makes it a sort control.
 */
export const TableColumn = Table.Column as Part<TableColumnProps, {
  /**
   * Classes added after the identity class `abmex-Table-Column` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-Column'
   */
  className?: TableColumnProps['className'];
}>;
/** `Table.ColumnResizer` (RAC ColumnResizer): the drag handle that resizes its column. It renders only inside a `Table.Column` of a Table in a ResizableTableContainer. */
export const TableColumnResizer = Table.ColumnResizer as Part<TableColumnResizerProps, {
  /**
   * Classes added after the identity class `abmex-Table-ColumnResizer` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-ColumnResizer'
   */
  className?: TableColumnResizerProps['className'];
}>;
/** `Table.Body` (RAC TableBody): the rows of a Table, static or from `items`; `renderEmptyState` shows when there are none. It renders only inside a Table. */
export const TableBody = Table.Body as Part<TableBodyProps, {
  /**
   * Classes added after the identity class `abmex-Table-Body` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-Body'
   */
  className?: TableBodyProps['className'];
}>;
/** `Table.Row` (RAC Row): one row of a Table, keyed by `id`, selectable and actionable. It renders only inside `Table.Body`. */
export const TableRow = Table.Row as Part<TableRowProps, {
  /**
   * Classes added after the identity class `abmex-Table-Row` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-Row'
   */
  className?: TableRowProps['className'];
}>;
/** `Table.Cell` (RAC Cell): one cell of a `Table.Row`, in column order. It renders only inside a row. */
export const TableCell = Table.Cell as Part<TableCellProps, {
  /**
   * Classes added after the identity class `abmex-Table-Cell` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-Cell'
   */
  className?: TableCellProps['className'];
}>;
/** `Table.Footer` (RAC TableFooter): the footer rows of a Table (totals, summaries), after `Table.Body`. It renders only inside a Table. */
export const TableFooter = Table.Footer as Part<TableFooterProps, {
  /**
   * Classes added after the identity class `abmex-Table-Footer` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-Footer'
   */
  className?: TableFooterProps['className'];
}>;
/** `Table.LoadMoreItem` (RAC TableLoadMoreItem): the sentinel row at the end of `Table.Body` that calls `onLoadMore` as it scrolls into view, showing its children while `isLoading`. */
export const TableLoadMoreItem = Table.LoadMoreItem as Part<TableLoadMoreItemProps, {
  /**
   * Classes added after the identity class `abmex-Table-LoadMoreItem` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-LoadMoreItem'
   */
  className?: TableLoadMoreItemProps['className'];
}>;
/**
 * `Table.DropIndicator` (RAC DropIndicator): the line between rows that shows where dragged data will
 * land. Return it from useDragAndDrop's `renderDropIndicator`, passing the `target` it is called with.
 * RAC renders it only for the current drop target, or for every position during a keyboard drag.
 */
export const DropIndicator = Table.DropIndicator as Part<TableDropIndicatorProps, {
  /**
   * Classes added after the identity class `abmex-Table-DropIndicator` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Table-DropIndicator'
   */
  className?: TableDropIndicatorProps['className'];
}>;
