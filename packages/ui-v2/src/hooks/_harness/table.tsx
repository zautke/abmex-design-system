// React Aria's hooks example for Table with row selection, sorting and column
// resizing, styled with ABMEX tokens (story support, not exported). The
// collection is built from React Stately's TableHeader, Column, TableBody, Row
// and Cell elements.
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { useFocusRing } from 'react-aria/useFocusRing';
import {
  useTable,
  useTableCell,
  useTableColumnHeader,
  useTableColumnResize,
  useTableHeaderRow,
  useTableRow,
  useTableRowGroup,
  useTableSelectAllCheckbox,
  useTableSelectionCheckbox,
  type AriaTableProps,
} from 'react-aria/useTable';
import { VisuallyHidden } from 'react-aria/VisuallyHidden';
import {
  Cell,
  Column,
  Row,
  TableBody,
  TableHeader,
  useTableColumnResizeState,
  useTableState,
  type SortDescriptor,
  type TableColumnResizeState,
  type TableState,
  type TableStateProps,
} from 'react-stately/useTableState';
import { look, useMark } from './shared';
import { Checkbox } from './toggle';

type Node = NonNullable<ReturnType<TableState<object>['collection']['getItem']>>;

// useTableColumnResizeState computes widths against a table width in CSS pixels (30rem at the default root size).
const TABLE_WIDTH = 480;

const pokemon = [
  { id: 'charizard', name: 'Charizard', type: 'Fire, Flying', level: 67 },
  { id: 'blastoise', name: 'Blastoise', type: 'Water', level: 56 },
  { id: 'venusaur', name: 'Venusaur', type: 'Grass, Poison', level: 83 },
  { id: 'pikachu', name: 'Pikachu', type: 'Electric', level: 100 },
];

export interface TableExampleProps extends AriaTableProps, Omit<TableStateProps<object>, 'children' | 'showSelectionCheckboxes' | 'sortDescriptor'> {
  /** Whether the Name and Type columns can be resized. */
  allowsResizing?: boolean;
}

/** The Table example: sortable, selectable rows; resizable columns. */
export function TableExample({ allowsResizing = false, ...props }: TableExampleProps) {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' });
  const rows = useMemo(() => {
    const key = sort.column as 'name' | 'type' | 'level';
    const sorted = [...pokemon].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    return sort.direction === 'descending' ? sorted.reverse() : sorted;
  }, [sort]);
  return (
    <Table aria-label="Pokémon" {...props} sortDescriptor={sort} onSortChange={setSort}>
      <TableHeader>
        <Column key="name" isRowHeader allowsSorting allowsResizing={allowsResizing}>Name</Column>
        <Column key="type" allowsSorting allowsResizing={allowsResizing}>Type</Column>
        <Column key="level" allowsSorting>Level</Column>
      </TableHeader>
      <TableBody items={rows}>
        {(item) => <Row key={item.id}><Cell>{item.name}</Cell><Cell>{item.type}</Cell><Cell>{item.level}</Cell></Row>}
      </TableBody>
    </Table>
  );
}

export interface TableProps extends AriaTableProps, Omit<TableStateProps<object>, 'showSelectionCheckboxes'> {}

export function Table(props: TableProps) {
  const state = useTableState({ ...props, showSelectionCheckboxes: props.selectionMode === 'multiple' && props.selectionBehavior !== 'replace' });
  const layout = useTableColumnResizeState({ tableWidth: TABLE_WIDTH }, state);
  const ref = useRef<HTMLTableElement>(null);
  const { collection } = state;
  const { gridProps } = useTable(props, state, ref);
  return (
    <table {...gridProps} {...useMark('useTable')} ref={ref} className={`w-120 table-fixed border-collapse rounded-base text-sm ${look.mark}`}>
      <TableRowGroup type="thead">
        {collection.headerRows.map((headerRow) => (
          <TableHeaderRow key={headerRow.key} item={headerRow} state={state}>
            {[...headerRow.childNodes].map((column) =>
              column.props.isSelectionCell ? <TableSelectAllCell key={column.key} column={column} state={state} /> : <TableColumnHeader key={column.key} column={column} state={state} layout={layout} />,
            )}
          </TableHeaderRow>
        ))}
      </TableRowGroup>
      <TableRowGroup type="tbody">
        {[...collection.body.childNodes].map((row) => (
          <TableRow key={row.key} item={row} state={state}>
            {[...row.childNodes].map((cell) =>
              cell.props.isSelectionCell ? <TableCheckboxCell key={cell.key} cell={cell} state={state} /> : <TableCell key={cell.key} cell={cell} state={state} />,
            )}
          </TableRow>
        ))}
      </TableRowGroup>
    </table>
  );
}

export function TableRowGroup({ type: Element, children }: { type: 'thead' | 'tbody'; children: ReactNode }) {
  const { rowGroupProps } = useTableRowGroup();
  const mark = useMark('useTableRowGroup');
  return <Element {...rowGroupProps} {...mark} className={Element === 'thead' ? `border-b border-border ${look.mark}` : look.mark}>{children}</Element>;
}

export function TableHeaderRow({ item, state, children }: { item: Node; state: TableState<object>; children: ReactNode }) {
  const ref = useRef<HTMLTableRowElement>(null);
  const { rowProps } = useTableHeaderRow({ node: item }, state, ref);
  return <tr {...rowProps} {...useMark('useTableHeaderRow')} ref={ref} className={look.mark}>{children}</tr>;
}

const cellLook = `px-2 py-1.5 text-start outline-none data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:-outline-offset-2 ${look.mark}`;

export function TableColumnHeader({ column, state, layout }: { column: Node; state: TableState<object>; layout: TableColumnResizeState<object> }) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { columnHeaderProps } = useTableColumnHeader({ node: column }, state, ref);
  const { isFocusVisible, focusProps } = useFocusRing();
  const sorted = state.sortDescriptor?.column === column.key;
  return (
    <th
      {...mergeProps(columnHeaderProps, focusProps)}
      {...useMark('useTableColumnHeader')}
      ref={ref}
      className={`relative font-medium text-fg ${cellLook}`}
      style={{ width: layout.getColumnWidth(column.key) }}
      data-focus-visible={isFocusVisible || undefined}>
      {column.rendered}
      {column.props.allowsSorting && <span aria-hidden="true" className={sorted ? 'text-fg' : 'text-fg-muted'}> {sorted && state.sortDescriptor?.direction === 'descending' ? '▼' : '▲'}</span>}
      {column.props.allowsResizing && <TableColumnResizer column={column} layout={layout} />}
    </th>
  );
}

export function TableColumnResizer({ column, layout }: { column: Node; layout: TableColumnResizeState<object> }) {
  const ref = useRef<HTMLInputElement>(null);
  const { resizerProps, inputProps, isResizing } = useTableColumnResize({ column, 'aria-label': `Resize ${column.textValue}` }, layout, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <div
      role="presentation"
      {...resizerProps}
      {...useMark('useTableColumnResize')}
      className={`absolute inset-y-1 end-0 w-1 cursor-col-resize rounded-full bg-border data-resizing:bg-primary data-focus-visible:bg-focus ${look.mark}`}
      data-resizing={isResizing || undefined}
      data-focus-visible={isFocusVisible || undefined}>
      {/* A visually hidden range input makes the width adjustable from the keyboard. */}
      <VisuallyHidden><input ref={ref} {...mergeProps(inputProps, focusProps)} /></VisuallyHidden>
    </div>
  );
}

export function TableRow({ item, state, children }: { item: Node; state: TableState<object>; children: ReactNode }) {
  const ref = useRef<HTMLTableRowElement>(null);
  const { rowProps, isSelected, isDisabled } = useTableRow({ node: item }, state, ref);
  const { isFocusVisible, focusProps } = useFocusRing();
  return (
    <tr
      {...mergeProps(rowProps, focusProps)}
      {...useMark('useTableRow')}
      ref={ref}
      className={`cursor-default outline-none data-selected:bg-primary-soft data-selected:text-primary-soft-fg data-disabled:opacity-disabled data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:-outline-offset-2 ${look.mark}`}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      data-focus-visible={isFocusVisible || undefined}>
      {children}
    </tr>
  );
}

export function TableCell({ cell, state }: { cell: Node; state: TableState<object> }) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { gridCellProps } = useTableCell({ node: cell }, state, ref);
  const { isFocusVisible, focusProps } = useFocusRing();
  return (
    <td {...mergeProps(gridCellProps, focusProps)} {...useMark('useTableCell')} ref={ref} className={cellLook} data-focus-visible={isFocusVisible || undefined}>
      {cell.rendered}
    </td>
  );
}

export function TableCheckboxCell({ cell, state }: { cell: Node; state: TableState<object> }) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { gridCellProps } = useTableCell({ node: cell }, state, ref);
  const { checkboxProps } = useTableSelectionCheckbox({ key: cell.parentKey! }, state);
  return (
    <td {...gridCellProps} ref={ref} className="w-10 px-2">
      <span {...useMark('useTableSelectionCheckbox')} className={`inline-flex rounded-base ${look.mark}`}><Checkbox {...checkboxProps} /></span>
    </td>
  );
}

export function TableSelectAllCell({ column, state }: { column: Node; state: TableState<object> }) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { columnHeaderProps } = useTableColumnHeader({ node: column }, state, ref);
  const { checkboxProps } = useTableSelectAllCheckbox(state);
  return (
    <th {...columnHeaderProps} ref={ref} className="w-10 px-2">
      {state.selectionManager.selectionMode === 'single' ? (
        <VisuallyHidden>{checkboxProps['aria-label']}</VisuallyHidden>
      ) : (
        <span {...useMark('useTableSelectAllCheckbox')} className={`inline-flex rounded-base ${look.mark}`}><Checkbox {...checkboxProps} /></span>
      )}
    </th>
  );
}
