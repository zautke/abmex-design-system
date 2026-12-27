import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TagGroup } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTagGroup',
  component: TagGroup,
  args: { label: 'Categories', description: 'Your interests', selectionMode: 'multiple', allowsRemoving: true, onSelectionChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] } },
  render: (args) => <HookExample hook="useTagGroup"><TagGroup {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTagGroup` builds a labelled `grid` of tags: arrow-key focus, selection, and removal with Delete or Backspace when `onRemove` is set. [React Aria docs](https://react-aria.adobe.com/TagGroup/useTagGroup)",
    partSource(source, 'TagGroup'),
  ),
});

export const Example = meta.story({});
