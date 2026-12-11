import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Select } from '../_harness/listbox';
import source from '../_harness/listbox.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSelect',
  component: Select,
  args: { label: 'Favorite animal', name: 'animal', placeholder: 'Select an animal', isDisabled: false, isRequired: false, onSelectionChange: fn() },
  render: (args) => <HookExample hook="useSelect"><Select {...args} /></HookExample>,
  parameters: hookParameters(
    "`useSelect` builds a select: a button that shows the chosen value and opens a listbox in a popover, typeahead on the closed button, and the props for its hidden native select. The state lives in `useSelectState`. [React Aria docs](https://react-aria.adobe.com/Select/useSelect)",
    partSource(source, 'Select'),
  ),
});

export const Example = meta.story({});
