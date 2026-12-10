import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Tree } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTreeItem',
  component: Tree,
  args: { 'aria-label': 'Files', selectionMode: 'multiple', onSelectionChange: fn(), onExpandedChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useTreeItem"><Tree {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTreeItem` builds one row of a tree: `aria-level`, `aria-expanded`, position in its set, and the props for its expand button. [React Aria docs](https://react-aria.adobe.com/Tree)",
    partSource(source, 'TreeItem'),
  ),
});

export const Example = meta.story({});
