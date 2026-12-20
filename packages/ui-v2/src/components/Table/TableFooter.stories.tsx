import preview from '@abmex/storybook/preview';
import { TableFooter } from '../../contract/__tests__/parts/Table';
import { Table } from './Table';

// Table.Footer renders only inside a Table, after Table.Body.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/TableFooter',
  component: TableFooter,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false } },
  render: (args) => (
    <Table aria-label="Files" className="max-w-2xl">
      <Table.Header>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
        <Table.Column id="size">Size (KB)</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row id="a"><Table.Cell>Quarterly report.pdf</Table.Cell><Table.Cell>420</Table.Cell></Table.Row>
        <Table.Row id="b"><Table.Cell>Budget 2027.xlsx</Table.Cell><Table.Cell>88</Table.Cell></Table.Row>
      </Table.Body>
      <Table.Footer {...args}>
        <Table.Row id="total"><Table.Cell>Total</Table.Cell><Table.Cell>508</Table.Cell></Table.Row>
      </Table.Footer>
    </Table>
  ),
});

export const Default = meta.story({});
