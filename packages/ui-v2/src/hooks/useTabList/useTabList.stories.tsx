import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Tabs } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTabList',
  component: Tabs,
  args: { 'aria-label': 'History of Rome', orientation: 'horizontal', keyboardActivation: 'automatic', isDisabled: false, onSelectionChange: fn() },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, keyboardActivation: { control: 'inline-radio', options: ['automatic', 'manual'] } },
  render: (args) => <HookExample hook="useTabList"><Tabs {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTabList` builds the `tablist`: arrow keys move between tabs (automatic or manual activation), and the orientation. The selected tab lives in `useTabListState`. [React Aria docs](https://react-aria.adobe.com/Tabs/useTabList)",
    partSource(source, 'Tabs'),
  ),
});

export const Example = meta.story({});
