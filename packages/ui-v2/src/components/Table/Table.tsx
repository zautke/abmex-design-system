// Table: an atom with dot parts on RAC Table. RAC owns the collection, rows
// and columns, keyboard grid navigation, selection, sorting, column resizing
// and drag and drop. Every piece is pattern-only, so each is a dot part
// (CCC-6): Header (TableHeader), Column, ColumnResizer, Body (TableBody), Row,
// Cell, Footer (TableFooter). Selection checkboxes are the ABMEX Checkbox in
// slot "selection"; resizable columns go in an ABMEX ResizableTableContainer.
import type { ReactElement, Ref } from 'react';
import {
  Cell as RACCell,
  Column as RACColumn,
  ColumnResizer as RACColumnResizer,
  Row as RACRow,
  Table as RACTable,
  TableBody as RACTableBody,
  TableFooter as RACTableFooter,
  TableHeader as RACTableHeader,
  type CellProps as RACCellProps,
  type ColumnProps as RACColumnProps,
  type ColumnResizerProps as RACColumnResizerProps,
  type RowProps as RACRowProps,
  type TableBodyProps as RACTableBodyProps,
  type TableFooterProps as RACTableFooterProps,
  type TableHeaderProps as RACTableHeaderProps,
  type TableProps as RACTableProps,
  type TableRenderProps,
  TableLoadMoreItem as RACTableLoadMoreItem,
  type TableLoadMoreItemProps as RACTableLoadMoreItemProps,
} from 'react-aria-components/Table';
import { DropIndicator as RACDropIndicator, type DropIndicatorProps as RACDropIndicatorProps } from 'react-aria-components/useDragAndDrop';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { useIsVirtualized } from '../ListBox/ListBox';

/** Table's look as a recipe, one function per part (OD-1). */
export const tableVariants = tv({
  slots: {
    loadMoreItem: 'text-center text-sm text-fg-muted',
    // RAC renders it between rows while a drag is over the table; it has no height of its own.
    dropIndicator: 'drop-target:outline-1 drop-target:outline-offset-0 drop-target:outline-primary',
    root: 'w-full border-collapse text-sm text-fg outline-none',
    header: 'border-b border-border',
    column: 'relative h-8 px-2 text-start font-medium text-fg-muted outline-none allows-sorting:cursor-default',
    columnResizer: 'absolute inset-y-1 end-0 w-1 cursor-col-resize rounded-base bg-border hover:bg-border-strong resizing:bg-primary',
    body: '',
    row: 'outline-none transition-colors duration-fast hover:bg-surface-2 selected:bg-primary-soft selected:text-primary-soft-fg disabled:opacity-disabled',
    cell: 'px-2 py-1.5 border-b border-border outline-none',
    footer: 'border-t border-border font-medium',
  },
  variants: {
    // Inside RAC's Virtualizer the root is the scroll container (a div, not a table), as a ListBox root always is.
    virtualized: { true: { root: 'overflow-auto' } },
  },
});
const styles = tableVariants();

export type TableOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Table?: TableOwnProps }
}

export interface TableProps extends RACTableProps, TableOwnProps {
  /**
   * Classes added after the identity class `abmex-Table` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Table'
   */
  className?: RACTableProps['className'];
  ref?: Ref<HTMLTableElement | HTMLDivElement>;
}
export interface TableHeaderProps<T = object> extends RACTableHeaderProps<T> {
  ref?: Ref<HTMLTableSectionElement | HTMLDivElement>;
}
export interface TableColumnProps extends RACColumnProps {
  ref?: Ref<HTMLTableCellElement | HTMLDivElement>;
}
export interface TableColumnResizerProps extends RACColumnResizerProps {
  ref?: Ref<HTMLDivElement>;
}
export interface TableBodyProps<T = object> extends RACTableBodyProps<T> {
  ref?: Ref<HTMLTableSectionElement | HTMLDivElement>;
}
export interface TableRowProps<T = object> extends RACRowProps<T> {
  ref?: Ref<HTMLTableRowElement | HTMLDivElement>;
}
export interface TableCellProps extends RACCellProps {
  ref?: Ref<HTMLTableCellElement | HTMLDivElement>;
}
export interface TableFooterProps<T = object> extends RACTableFooterProps<T> {
  ref?: Ref<HTMLTableSectionElement | HTMLDivElement>;
}

export interface TableLoadMoreItemProps extends RACTableLoadMoreItemProps {
  ref?: Ref<HTMLTableRowElement>;
}

export interface TableDropIndicatorProps extends RACDropIndicatorProps {
  ref?: Ref<HTMLElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Table');

function Root(input: TableProps) {
  const { unstyled, className, ...props } = useDefaults('Table', input);
  const virtualized = useIsVirtualized();
  return (
    <Scope value={{ unstyled }}>
      <RACTable data-slot="table" {...props} className={composeClassName<TableRenderProps>(className, unstyled, 'abmex-Table', () => styles.root({ virtualized }))} />
    </Scope>
  );
}

/** `Table` (root) with `.Header`, `.Column`, `.ColumnResizer`, `.Body`, `.Row`, `.Cell`, `.Footer`. Collection parts keep RAC's item type parameter. */
export const Table = Object.assign(Root, {
  Header: partOf<TableHeaderProps>(usePart, 'Table', 'Header', RACTableHeader, { rac: true, defaults: styles.header() }) as <T>(props: TableHeaderProps<T>) => ReactElement,
  Column: partOf<TableColumnProps>(usePart, 'Table', 'Column', RACColumn, { rac: true, defaults: styles.column() }),
  ColumnResizer: partOf<TableColumnResizerProps>(usePart, 'Table', 'ColumnResizer', RACColumnResizer, { rac: true, defaults: styles.columnResizer() }),
  Body: partOf<TableBodyProps>(usePart, 'Table', 'Body', RACTableBody, { rac: true, defaults: styles.body() }) as <T>(props: TableBodyProps<T>) => ReactElement,
  Row: partOf<TableRowProps>(usePart, 'Table', 'Row', RACRow, { rac: true, defaults: styles.row() }) as <T>(props: TableRowProps<T>) => ReactElement,
  Cell: partOf<TableCellProps>(usePart, 'Table', 'Cell', RACCell, { rac: true, defaults: styles.cell() }),
  Footer: partOf<TableFooterProps>(usePart, 'Table', 'Footer', RACTableFooter, { rac: true, defaults: styles.footer() }) as <T>(props: TableFooterProps<T>) => ReactElement,
  /** RAC's TableLoadMoreItem: the sentinel that loads more items, showing its children while loading. */
  LoadMoreItem: partOf<TableLoadMoreItemProps>(usePart, 'Table', 'LoadMoreItem', RACTableLoadMoreItem, { rac: true, defaults: styles.loadMoreItem() }) as (props: TableLoadMoreItemProps) => ReactElement,
  /** RAC's DropIndicator: where dragged items will land. Return it from useDragAndDrop's `renderDropIndicator`. */
  DropIndicator: partOf<TableDropIndicatorProps>(usePart, 'Table', 'DropIndicator', RACDropIndicator, { rac: true, defaults: styles.dropIndicator() }) as (props: TableDropIndicatorProps) => ReactElement,
});
