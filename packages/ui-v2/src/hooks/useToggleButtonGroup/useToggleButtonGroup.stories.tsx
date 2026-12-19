import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ToggleButtonGroupExample } from '../_harness/button';
import source from '../_harness/button.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useToggleButtonGroup',
  component: ToggleButtonGroupExample,
  args: { selectionMode: 'single', orientation: 'horizontal', disallowEmptySelection: false, isDisabled: false, onSelectionChange: fn() },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args) => <HookExample hook="useToggleButtonGroup"><ToggleButtonGroupExample {...args} /></HookExample>,
  parameters: hookParameters(
    '`useToggleButtonGroup` groups toggle buttons: the `radiogroup` or `toolbar` role, arrow-key focus movement between items, and single or multiple selection held in `useToggleGroupState`. [React Aria docs](https://react-aria.adobe.com/ToggleButtonGroup/useToggleButtonGroup)',
    partSource(source, 'ToggleButtonGroup'),
  ),
});

export const Example = meta.story({});
