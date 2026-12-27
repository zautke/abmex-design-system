import preview from '@abmex/storybook/preview';
import { TableColumnResizer } from '../../contract/__tests__/parts/Table';
import { ResizableTableContainer } from '../ResizableTableContainer/ResizableTableContainer';
import { Table } from './Table';

// Table.ColumnResizer renders only inside a Table.Column of a Table in a ResizableTableContainer.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/ColumnResizer',
  component: TableColumnResizer,
  args: { 'aria-label': 'Resize Name' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ResizableTableContainer className="max-w-2xl">
      <Table aria-label="Files">
        <Table.Header>
          <Table.Column id="name" isRowHeader>Name<Table.ColumnResizer {...args} /></Table.Column>
          <Table.Column id="kind">Kind</Table.Column>
        </Table.Header>
        <Table.Body>
          <Table.Row id="a"><Table.Cell>Quarterly report.pdf</Table.Cell><Table.Cell>PDF</Table.Cell></Table.Row>
          <Table.Row id="b"><Table.Cell>Budget 2027.xlsx</Table.Cell><Table.Cell>Spreadsheet</Table.Cell></Table.Row>
        </Table.Body>
      </Table>
    </ResizableTableContainer>
  ),
});

export const Default = meta.story({});
