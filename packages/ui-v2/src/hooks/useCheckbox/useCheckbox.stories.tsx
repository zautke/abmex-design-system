import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Checkbox } from '../_harness/toggle';
import source from '../_harness/toggle.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCheckbox',
  component: Checkbox,
  args: { children: 'Subscribe', defaultSelected: false, isIndeterminate: false, isDisabled: false, isInvalid: false, onChange: fn() },
  argTypes: { children: { control: 'text' } },
  render: (args) => <HookExample hook="useCheckbox"><Checkbox {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCheckbox` builds a checkbox on a visually hidden native `<input type=\"checkbox\">`: label wiring, selected, indeterminate, invalid and disabled states, and form participation. State comes from `useToggleState`. [React Aria docs](https://react-aria.adobe.com/Checkbox/useCheckbox)",
    partSource(source, 'Checkbox'),
  ),
});

export const Example = meta.story({});
