import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { GridList } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useGridList',
  component: GridList,
  args: { 'aria-label': 'Pokémon', selectionMode: 'multiple', selectionBehavior: 'toggle', onSelectionChange: fn(), onAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useGridList"><GridList {...args} /></HookExample>,
  parameters: hookParameters(
    "`useGridList` builds a list of interactive rows as a `grid`: arrow keys between rows and into their controls, selection with checkboxes or highlight, and row actions. [React Aria docs](https://react-aria.adobe.com/GridList/useGridList)",
    partSource(source, 'GridList'),
  ),
});

export const Example = meta.story({});
