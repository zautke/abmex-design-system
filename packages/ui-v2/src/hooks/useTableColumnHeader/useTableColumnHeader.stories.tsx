import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableExample } from '../_harness/table';
import source from '../_harness/table.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTableColumnHeader',
  component: TableExample,
  args: { selectionMode: 'multiple', selectionBehavior: 'toggle', allowsResizing: true, disallowEmptySelection: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTableColumnHeader"><TableExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTableColumnHeader` builds a `columnheader`: focus, `aria-sort`, and sorting on press for a sortable column. [React Aria docs](https://react-aria.adobe.com/Table/useTable)",
    partSource(source, 'TableColumnHeader'),
  ),
});

export const Example = meta.story({});
