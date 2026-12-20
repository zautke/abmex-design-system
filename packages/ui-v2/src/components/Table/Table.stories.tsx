import preview from '@abmex/storybook/preview';
import { useMemo, useState } from 'react';
import { fn } from 'storybook/test';
import { Checkbox } from '../Checkbox/Checkbox';
import { ResizableTableContainer } from '../ResizableTableContainer/ResizableTableContainer';
import { Table } from './Table';

const rows = [
  { id: 'a', name: 'Quarterly report.pdf', size: 420, kind: 'PDF' },
  { id: 'b', name: 'Budget 2027.xlsx', size: 88, kind: 'Spreadsheet' },
  { id: 'c', name: 'Meeting notes.md', size: 4, kind: 'Markdown' },
];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table',
  component: Table,
  args: { 'aria-label': 'Files', selectionMode: 'multiple', unstyled: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectedKeys: { control: false }, sortDescriptor: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => {
    const [sort, setSort] = useState<{ column: string | number; direction: 'ascending' | 'descending' }>({ column: 'name', direction: 'ascending' });
    const sorted = useMemo(() => [...rows].sort((a, b) => {
      const k = sort.column as 'name' | 'size';
      const r = a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0;
      return sort.direction === 'ascending' ? r : -r;
    }), [sort]);
    return (
      <ResizableTableContainer className="max-w-2xl">
        <Table {...args} sortDescriptor={sort} onSortChange={(d) => setSort(d as typeof sort)}>
          <Table.Header>
            {args.selectionMode === 'multiple' && <Table.Column><Checkbox slot="selection" /></Table.Column>}
            <Table.Column id="name" isRowHeader allowsSorting>Name<Table.ColumnResizer /></Table.Column>
            <Table.Column id="kind">Kind</Table.Column>
            <Table.Column id="size" allowsSorting>Size (KB)</Table.Column>
          </Table.Header>
          <Table.Body items={sorted}>
            {(row) => (
              <Table.Row id={row.id}>
                {args.selectionMode === 'multiple' && <Table.Cell><Checkbox slot="selection" /></Table.Cell>}
                <Table.Cell>{row.name}</Table.Cell>
                <Table.Cell>{row.kind}</Table.Cell>
                <Table.Cell>{row.size}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      </ResizableTableContainer>
    );
  },
});

export const Default = meta.story({});
export const NoSelection = meta.story({ args: { selectionMode: 'none' } });
