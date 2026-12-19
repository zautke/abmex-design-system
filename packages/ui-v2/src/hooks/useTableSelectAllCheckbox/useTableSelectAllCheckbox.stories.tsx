import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableExample } from '../_harness/table';
import source from '../_harness/table.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTableSelectAllCheckbox',
  component: TableExample,
  args: { selectionMode: 'multiple', selectionBehavior: 'toggle', allowsResizing: true, disallowEmptySelection: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTableSelectAllCheckbox"><TableExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTableSelectAllCheckbox` returns the checkbox props that select or clear every row, indeterminate when some rows are selected. [React Aria docs](https://react-aria.adobe.com/Table/useTable)",
    partSource(source, 'TableSelectAllCell'),
  ),
});

export const Example = meta.story({});
