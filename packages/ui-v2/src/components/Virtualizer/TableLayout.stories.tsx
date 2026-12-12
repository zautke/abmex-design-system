import preview from '@abmex/storybook/preview';
import { TableLayout as TableLayoutDocs } from '../../contract/__tests__/parts/Reexports';
import { Table } from '../Table/Table';
import { TableLayout, Virtualizer } from './index';

const kinds = ['PDF', 'Spreadsheet', 'Markdown', 'Image'];
const files = Array.from({ length: 150 }, (_, index) => ({
  id: index + 1,
  name: `File ${index + 1}`,
  kind: kinds[index % kinds.length],
  size: ((index * 37) % 900) + 4,
}));

// TableLayout is a class, not a component: it is passed to Virtualizer as `layout`, and the
// controls are its `layoutOptions`.
// Item counts are modest because the jsdom story checks (axe, server render) render every item:
// jsdom has no layout, so nothing is virtualized there.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Virtualizer/TableLayout',
  component: TableLayoutDocs,
  args: { rowHeight: 36, headingHeight: 36, gap: 0, padding: 0 },
  argTypes: {
    rowHeight: { control: { type: 'number', min: 24, max: 96 } },
    headingHeight: { control: { type: 'number', min: 24, max: 96 } },
    gap: { control: { type: 'number', min: 0, max: 24 } },
    padding: { control: { type: 'number', min: 0, max: 24 } },
    columnWidths: { control: false },
  },
  parameters: { docs: { source: { type: 'code' } } },
});

/** A virtualized Table of 150 rows: the header stays in place while the body scrolls. */
export const Default = meta.story({
  render: (args) => (
    <Virtualizer layout={TableLayout} layoutOptions={args}>
      <Table aria-label="Files" selectionMode="single" className="h-64 max-w-xl overflow-auto border border-border rounded-base">
        <Table.Header>
          <Table.Column id="name" isRowHeader>Name</Table.Column>
          <Table.Column id="kind">Kind</Table.Column>
          <Table.Column id="size">Size (KB)</Table.Column>
        </Table.Header>
        <Table.Body items={files}>
          {(file) => (
            <Table.Row id={file.id}>
              <Table.Cell>{file.name}</Table.Cell>
              <Table.Cell>{file.kind}</Table.Cell>
              <Table.Cell>{file.size}</Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
    </Virtualizer>
  ),
});
