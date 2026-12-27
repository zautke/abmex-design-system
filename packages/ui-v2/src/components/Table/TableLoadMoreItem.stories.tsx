import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableLoadMoreItem } from '../../contract/__tests__/parts/Table';
import { Table } from './Table';

// Table.LoadMoreItem sits after the rows of Table.Body; isLoading shows its children in a loader row.
// The story starts idle: in RAC 1.23 the loader row of a flat table carries aria-level, which ARIA
// allows only in a treegrid (axe aria-conditional-attr), so a loading story fails the CF-16 scan.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/TableLoadMoreItem',
  component: TableLoadMoreItem,
  args: { isLoading: false, children: 'Loading more…', onLoadMore: fn() },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Table aria-label="Files" className="max-w-2xl">
      <Table.Header>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
      </Table.Header>
      <Table.Body>
        <Table.Row id="a"><Table.Cell>Quarterly report.pdf</Table.Cell></Table.Row>
        <Table.Row id="b"><Table.Cell>Budget 2027.xlsx</Table.Cell></Table.Row>
        <Table.LoadMoreItem {...args} />
      </Table.Body>
    </Table>
  ),
});

export const Idle = meta.story({});
