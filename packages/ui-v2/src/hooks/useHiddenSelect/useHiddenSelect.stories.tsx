import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SelectForm } from '../_harness/listbox';
import source from '../_harness/listbox.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useHiddenSelect',
  component: SelectForm,
  args: { label: 'Favorite animal', name: 'animal', placeholder: 'Select an animal', isDisabled: false, isRequired: false, onSelectionChange: fn() },
  render: (args) => <HookExample hook="useHiddenSelect" note="The hidden native select (visually hidden, so no ring) sends the value with the form: choose an animal and submit."><SelectForm {...args} /></HookExample>,
  parameters: hookParameters(
    "`useHiddenSelect` renders a visually hidden native `<select>` beside a custom select, so its value is submitted with a form and browser autofill can fill it. [React Aria docs](https://react-aria.adobe.com/Select/useSelect)",
    partSource(source, 'HiddenSelect'),
  ),
});

export const Example = meta.story({});
