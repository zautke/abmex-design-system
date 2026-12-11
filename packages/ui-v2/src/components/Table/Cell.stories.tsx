import preview from '@abmex/storybook/preview';
import { TableCell } from '../../contract/__tests__/parts/Table';
import { Table } from './Table';

// Table.Cell renders only inside a Table.Row; the controls drive the first cell.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/Cell',
  component: TableCell,
  args: { children: 'Quarterly report.pdf', textValue: 'Quarterly report.pdf' },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Table aria-label="Files" className="max-w-2xl">
      <Table.Header>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
        <Table.Column id="kind">Kind</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row id="a"><Table.Cell {...args} /><Table.Cell>PDF</Table.Cell></Table.Row>
        <Table.Row id="b"><Table.Cell>Budget 2027.xlsx</Table.Cell><Table.Cell>Spreadsheet</Table.Cell></Table.Row>
      </Table.Body>
    </Table>
  ),
});

export const Default = meta.story({});
