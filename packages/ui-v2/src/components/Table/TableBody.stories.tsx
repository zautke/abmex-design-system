import preview from '@abmex/storybook/preview';
import { TableBody } from '../../contract/__tests__/parts/Table';
import { Table } from './Table';

// Table.Body renders only inside a Table, after Table.Header.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/TableBody',
  component: TableBody,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false }, renderEmptyState: { control: false } },
  render: (args) => (
    <Table aria-label="Files" className="max-w-2xl">
      <Table.Header>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
        <Table.Column id="kind">Kind</Table.Column>
      </Table.Header>
      <Table.Body {...args}>
        <Table.Row id="a"><Table.Cell>Quarterly report.pdf</Table.Cell><Table.Cell>PDF</Table.Cell></Table.Row>
        <Table.Row id="b"><Table.Cell>Budget 2027.xlsx</Table.Cell><Table.Cell>Spreadsheet</Table.Cell></Table.Row>
      </Table.Body>
    </Table>
  ),
});

export const Default = meta.story({});
/** No rows: the body shows its empty state. */
export const Empty = meta.story({
  render: (args) => (
    <Table aria-label="Files" className="max-w-2xl">
      <Table.Header>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
      </Table.Header>
      <Table.Body {...args} renderEmptyState={() => 'No files.'}>{[]}</Table.Body>
    </Table>
  ),
});
