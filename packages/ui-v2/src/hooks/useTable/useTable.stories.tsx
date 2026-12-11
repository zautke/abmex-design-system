import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableExample } from '../_harness/table';
import source from '../_harness/table.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTable',
  component: TableExample,
  args: { selectionMode: 'multiple', selectionBehavior: 'toggle', allowsResizing: true, disallowEmptySelection: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTable"><TableExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTable` builds a `grid` table: arrow-key navigation between rows and cells, row selection and actions, sorting, and announcements of selection changes. Rows, columns and selection live in `useTableState`. [React Aria docs](https://react-aria.adobe.com/Table/useTable)",
    partSource(source, 'Table'),
  ),
});

export const Example = meta.story({});
