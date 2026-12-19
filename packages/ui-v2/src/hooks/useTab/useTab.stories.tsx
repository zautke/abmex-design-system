import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Tabs } from '../_harness/grid';
import source from '../_harness/grid.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTab',
  component: Tabs,
  args: { 'aria-label': 'History of Rome', orientation: 'horizontal', keyboardActivation: 'automatic', isDisabled: false, onSelectionChange: fn() },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, keyboardActivation: { control: 'inline-radio', options: ['automatic', 'manual'] } },
  render: (args) => <HookExample hook="useTab"><Tabs {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTab` builds one `tab`: selection on press or focus, `aria-selected`, and `aria-controls` pointing at its panel. [React Aria docs](https://react-aria.adobe.com/Tabs/useTabList)",
    partSource(source, 'Tab'),
  ),
});

export const Example = meta.story({});
