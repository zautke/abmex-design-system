import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableExample } from '../_harness/table';
import source from '../_harness/table.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTableRowGroup',
  component: TableExample,
  args: { selectionMode: 'multiple', selectionBehavior: 'toggle', allowsResizing: true, disallowEmptySelection: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTableRowGroup"><TableExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTableRowGroup` gives a table section (`thead`, `tbody`) its `rowgroup` role when the table is not built from native table elements. [React Aria docs](https://react-aria.adobe.com/Table/useTable)",
    partSource(source, 'TableRowGroup'),
  ),
});

export const Example = meta.story({});
