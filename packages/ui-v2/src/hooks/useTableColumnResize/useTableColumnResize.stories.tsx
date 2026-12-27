import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TableExample } from '../_harness/table';
import source from '../_harness/table.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTableColumnResize',
  component: TableExample,
  args: { selectionMode: 'multiple', selectionBehavior: 'toggle', allowsResizing: true, disallowEmptySelection: false, onSelectionChange: fn(), onRowAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTableColumnResize"><TableExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTableColumnResize` builds a column resizer: dragging, and a visually hidden range input that resizes the column from the keyboard. Widths come from `useTableColumnResizeState`. [React Aria docs](https://react-aria.adobe.com/Table/useTable)",
    partSource(source, 'TableColumnResizer'),
  ),
});

export const Example = meta.story({});
