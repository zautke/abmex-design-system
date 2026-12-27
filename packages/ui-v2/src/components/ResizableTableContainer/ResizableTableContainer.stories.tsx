import preview from '@abmex/storybook/preview';
import { Table } from '../Table/Table';
import { ResizableTableContainer } from './ResizableTableContainer';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ResizableTableContainer',
  component: ResizableTableContainer,
  args: { unstyled: false },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ResizableTableContainer {...args} className="max-w-xl">
      <Table aria-label="Columns">
        <Table.Header>
          <Table.Column isRowHeader>Drag my edge<Table.ColumnResizer /></Table.Column>
          <Table.Column>Second<Table.ColumnResizer /></Table.Column>
          <Table.Column>Third</Table.Column>
        </Table.Header>
        <Table.Body>
          <Table.Row><Table.Cell>One</Table.Cell><Table.Cell>Two</Table.Cell><Table.Cell>Three</Table.Cell></Table.Row>
        </Table.Body>
      </Table>
    </ResizableTableContainer>
  ),
});

export const Default = meta.story({});
