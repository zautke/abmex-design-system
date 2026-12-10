import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TagGroup } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTag',
  component: TagGroup,
  args: { label: 'Categories', description: 'Your interests', selectionMode: 'multiple', allowsRemoving: true, onSelectionChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] } },
  render: (args) => <HookExample hook="useTag"><TagGroup {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTag` builds one tag: its row and cell, selection, and the props for its remove button. [React Aria docs](https://react-aria.adobe.com/TagGroup/useTagGroup)",
    partSource(source, 'Tag'),
  ),
});

export const Example = meta.story({});
