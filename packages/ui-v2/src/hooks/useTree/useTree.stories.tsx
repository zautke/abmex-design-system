import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Tree } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTree',
  component: Tree,
  args: { 'aria-label': 'Files', selectionMode: 'multiple', onSelectionChange: fn(), onExpandedChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTree"><Tree {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTree` builds a `treegrid` of nested rows: arrow keys move between rows, right and left expand and collapse, and selection. The expansion lives in `useTreeState`. [React Aria docs](https://react-aria.adobe.com/Tree)",
    partSource(source, 'Tree'),
  ),
});

export const Example = meta.story({});
