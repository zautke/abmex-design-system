import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { GridList } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useGridListSection',
  component: GridList,
  args: { 'aria-label': 'Pokémon', selectionMode: 'multiple', selectionBehavior: 'toggle', onSelectionChange: fn(), onAction: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useGridListSection"><GridList {...args} /></HookExample>,
  parameters: hookParameters(
    "`useGridListSection` groups rows of a grid list: a labelled `rowgroup` with a header row and `rowheader`. [React Aria docs](https://react-aria.adobe.com/GridList/useGridList)",
    partSource(source, 'GridListSection'),
  ),
});

export const Example = meta.story({});
