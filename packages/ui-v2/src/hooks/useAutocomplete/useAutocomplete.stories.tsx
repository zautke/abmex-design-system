import preview from '@abmex/storybook/preview';
import { Autocomplete } from '../_harness/listbox';
import source from '../_harness/listbox.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useAutocomplete',
  component: Autocomplete,
  args: { label: 'Search fruit', defaultInputValue: '', disableAutoFocusFirst: false, disableVirtualFocus: false },
  render: (args) => <HookExample hook="useAutocomplete"><Autocomplete {...args} /></HookExample>,
  parameters: hookParameters(
    "`useAutocomplete` connects a text input to a collection it filters: arrow keys in the input move virtual focus through the collection, and Enter acts on the focused item. It returns props for the input's hook and for the collection's hook. [React Aria docs](https://react-aria.adobe.com/Autocomplete)",
    partSource(source, 'Autocomplete'),
  ),
});

export const Example = meta.story({});
