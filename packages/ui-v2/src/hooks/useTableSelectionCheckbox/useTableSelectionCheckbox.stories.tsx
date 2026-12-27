import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableExample } from '../_harness/table';
import source from '../_harness/table.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTableSelectionCheckbox',
  component: TableExample,
  args: { selectionMode: 'multiple', selectionBehavior: 'toggle', allowsResizing: true, disallowEmptySelection: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTableSelectionCheckbox"><TableExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTableSelectionCheckbox` returns the checkbox props that select one row, labelled by the row header. [React Aria docs](https://react-aria.adobe.com/Table/useTable)",
    partSource(source, 'TableCheckboxCell'),
  ),
});

export const Example = meta.story({});
