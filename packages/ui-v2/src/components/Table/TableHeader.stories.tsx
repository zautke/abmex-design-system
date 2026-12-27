import preview from '@abmex/storybook/preview';
import { TableHeader } from '../../contract/__tests__/parts/Table';
import { Table } from './Table';

// Table.Header renders only inside a Table; the controls drive the header row.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/TableHeader',
  component: TableHeader,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, columns: { control: false }, dependencies: { control: false } },
  render: (args) => (
    <Table aria-label="Files" className="max-w-2xl">
      <Table.Header {...args}>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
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
