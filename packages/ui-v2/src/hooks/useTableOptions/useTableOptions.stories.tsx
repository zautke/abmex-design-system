import preview from '@abmex/storybook/preview';
import type { ReactNode } from 'react';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Table } from '../../components/Table/Table';
import { VisuallyHidden } from '../../components/VisuallyHidden';
import { useTableOptions } from './index';

const files = [
  { id: 'report', name: 'Quarterly report.pdf', kind: 'PDF' },
  { id: 'budget', name: 'Budget 2027.xlsx', kind: 'Spreadsheet' },
  { id: 'notes', name: 'Meeting notes.md', kind: 'Markdown' },
];

/** A reusable header: useTableOptions tells it whether to add a selection column, and with a select-all checkbox. */
function FilesHeader({ children }: { children: ReactNode }) {
  const { selectionMode, selectionBehavior } = useTableOptions();
  return (
    <Table.Header>
      {selectionBehavior === 'toggle' && selectionMode !== 'none' && (
        <Table.Column>{selectionMode === 'multiple' ? <Checkbox slot="selection" /> : <VisuallyHidden>Select</VisuallyHidden>}</Table.Column>
      )}
      {children}
    </Table.Header>
  );
}

/** A reusable row: the same options decide whether it renders a selection checkbox. */
function FilesRow({ id, children }: { id: string; children: ReactNode }) {
  const { selectionMode, selectionBehavior } = useTableOptions();
  return (
    <Table.Row id={id}>
      {selectionBehavior === 'toggle' && selectionMode !== 'none' && <Table.Cell><Checkbox slot="selection" /></Table.Cell>}
      {children}
    </Table.Row>
  );
}

function TableOptionsDemo({ selectionMode, selectionBehavior }: { selectionMode: 'none' | 'single' | 'multiple'; selectionBehavior: 'toggle' | 'replace' }) {
  return (
    <Table aria-label="Files" selectionMode={selectionMode} selectionBehavior={selectionBehavior} className="max-w-xl">
      <FilesHeader>
        <Table.Column isRowHeader>Name</Table.Column>
        <Table.Column>Kind</Table.Column>
      </FilesHeader>
      <Table.Body items={files}>
        {(file) => (
          <FilesRow id={file.id}>
            <Table.Cell>{file.name}</Table.Cell>
            <Table.Cell>{file.kind}</Table.Cell>
          </FilesRow>
        )}
      </Table.Body>
    </Table>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTableOptions',
  args: { selectionMode: 'multiple' as 'none' | 'single' | 'multiple', selectionBehavior: 'toggle' as 'toggle' | 'replace' },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] },
  },
  parameters: {
    docs: {
      description: {
        component: `**useTableOptions** reads, inside a Table, the table-wide options a reusable header or row needs: \`selectionMode\`, \`selectionBehavior\`, \`disallowEmptySelection\` and \`allowsDragging\`. Wrap \`Table.Header\` and \`Table.Row\` in your own components and let them add a selection column (with a select-all checkbox in multiple selection) or a drag handle column only when the table asks for one.

From React Aria Components (\`react-aria-components/Table\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [Table, reusable wrappers](https://react-aria.adobe.com/Table).

\`\`\`tsx
function FilesHeader({ children }) {
  const { selectionMode, selectionBehavior } = useTableOptions();
  return <Table.Header>{selectionBehavior === 'toggle' && selectionMode === 'multiple' && <Table.Column><Checkbox slot="selection" /></Table.Column>}{children}</Table.Header>;
}
\`\`\``,
      },
    },
  },
  render: ({ selectionMode, selectionBehavior }) => <TableOptionsDemo selectionMode={selectionMode} selectionBehavior={selectionBehavior} />,
});

export const Default = meta.story({});
