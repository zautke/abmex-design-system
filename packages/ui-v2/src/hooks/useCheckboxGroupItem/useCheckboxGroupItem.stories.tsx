import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { CheckboxGroupExample } from '../_harness/toggle';
import source from '../_harness/toggle.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCheckboxGroupItem',
  component: CheckboxGroupExample,
  args: { label: 'Sports', isDisabled: false, onChange: fn() },
  render: (args) => <HookExample hook="useCheckboxGroupItem"><CheckboxGroupExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCheckboxGroupItem` builds one checkbox inside a checkbox group: it reads and toggles its `value` in the shared group state, and takes the group's disabled, read-only and invalid states. [React Aria docs](https://react-aria.adobe.com/CheckboxGroup/useCheckboxGroup)",
    partSource(source, 'CheckboxGroupItem'),
  ),
});

export const Example = meta.story({});
