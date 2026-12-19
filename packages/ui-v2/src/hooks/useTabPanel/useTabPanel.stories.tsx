import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Tabs } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTabPanel',
  component: Tabs,
  args: { 'aria-label': 'History of Rome', orientation: 'horizontal', keyboardActivation: 'automatic', isDisabled: false, onSelectionChange: fn() },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, keyboardActivation: { control: 'inline-radio', options: ['automatic', 'manual'] } },
  render: (args) => <HookExample hook="useTabPanel"><Tabs {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTabPanel` builds the `tabpanel` of the selected tab, labelled by it, and makes the panel focusable when it holds nothing focusable. [React Aria docs](https://react-aria.adobe.com/Tabs/useTabList)",
    partSource(source, 'TabPanel'),
  ),
});

export const Example = meta.story({});
