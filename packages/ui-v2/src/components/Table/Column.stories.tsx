import preview from '@abmex/storybook/preview';
import { TableColumn } from '../../contract/__tests__/parts/Table';
import { Table } from './Table';

// Table.Column renders only inside Table.Header; the controls drive the first column.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/Column',
  component: TableColumn,
  args: { id: 'name', children: 'Name', isRowHeader: true, allowsSorting: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Table aria-label="Files" className="max-w-2xl" sortDescriptor={{ column: 'name', direction: 'ascending' }}>
      <Table.Header>
        <Table.Column {...args} />
        <Table.Column id="kind">Kind</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row id="a"><Table.Cell>Quarterly report.pdf</Table.Cell><Table.Cell>PDF</Table.Cell></Table.Row>
        <Table.Row id="b"><Table.Cell>Budget 2027.xlsx</Table.Cell><Table.Cell>Spreadsheet</Table.Cell></Table.Row>
      </Table.Body>
    </Table>
  ),
});

export const Default = meta.story({});
export const Sortable = meta.story({ args: { allowsSorting: true } });
