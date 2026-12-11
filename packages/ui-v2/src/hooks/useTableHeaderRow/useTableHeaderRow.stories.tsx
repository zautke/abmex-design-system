import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableExample } from '../_harness/table';
import source from '../_harness/table.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTableHeaderRow',
  component: TableExample,
  args: { selectionMode: 'multiple', selectionBehavior: 'toggle', allowsResizing: true, disallowEmptySelection: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTableHeaderRow"><TableExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTableHeaderRow` builds a header `row` of a table with its row index. [React Aria docs](https://react-aria.adobe.com/Table/useTable)",
    partSource(source, 'TableHeaderRow'),
  ),
});

export const Example = meta.story({});
