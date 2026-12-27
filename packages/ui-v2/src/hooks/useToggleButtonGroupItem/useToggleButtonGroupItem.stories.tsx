import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ToggleButtonGroupExample } from '../_harness/button';
import source from '../_harness/button.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useToggleButtonGroupItem',
  component: ToggleButtonGroupExample,
  args: { selectionMode: 'single', orientation: 'horizontal', disallowEmptySelection: false, isDisabled: false, onSelectionChange: fn() },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args) => <HookExample hook="useToggleButtonGroupItem"><ToggleButtonGroupExample {...args} /></HookExample>,
  parameters: hookParameters(
    '`useToggleButtonGroupItem` builds one button inside a toggle button group: it reads and updates the shared group state by the item\'s `id` and takes `radio` semantics when the group allows a single selection. [React Aria docs](https://react-aria.adobe.com/ToggleButtonGroup/useToggleButtonGroup)',
    partSource(source, 'ToggleButtonGroupItem'),
  ),
});

export const Example = meta.story({});
