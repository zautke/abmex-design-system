import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableRow } from '../../contract/__tests__/parts/Table';
import { Table } from './Table';

// Table.Row renders only inside Table.Body; the controls drive the first row.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/Row',
  component: TableRow,
  args: { id: 'a', textValue: 'Quarterly report.pdf', isDisabled: false, onAction: fn() },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, columns: { control: false }, dependencies: { control: false }, value: { control: false }, render: { control: false } },
  render: (args) => (
    <Table aria-label="Files" selectionMode="multiple" className="max-w-2xl">
      <Table.Header>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
        <Table.Column id="kind">Kind</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row {...args}><Table.Cell>Quarterly report.pdf</Table.Cell><Table.Cell>PDF</Table.Cell></Table.Row>
        <Table.Row id="b"><Table.Cell>Budget 2027.xlsx</Table.Cell><Table.Cell>Spreadsheet</Table.Cell></Table.Row>
      </Table.Body>
    </Table>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
