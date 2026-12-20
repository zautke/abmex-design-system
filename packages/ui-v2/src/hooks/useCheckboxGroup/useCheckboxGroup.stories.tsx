import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { CheckboxGroupExample } from '../_harness/toggle';
import source from '../_harness/toggle.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCheckboxGroup',
  component: CheckboxGroupExample,
  args: { label: 'Sports', description: 'Pick any', isDisabled: false, isReadOnly: false, isInvalid: false, onChange: fn() },
  render: (args) => <HookExample hook="useCheckboxGroup"><CheckboxGroupExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCheckboxGroup` labels a set of checkboxes as one `group`, describes it, and validates it as a whole; the selected values live in `useCheckboxGroupState`. [React Aria docs](https://react-aria.adobe.com/CheckboxGroup/useCheckboxGroup)",
    partSource(source, 'CheckboxGroup'),
  ),
});

export const Example = meta.story({});
