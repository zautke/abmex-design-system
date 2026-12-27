import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ListBoxExample } from '../_harness/listbox';
import source from '../_harness/listbox.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useListBox',
  component: ListBoxExample,
  args: { label: 'Groceries', selectionMode: 'multiple', selectionBehavior: 'toggle', shouldFocusWrap: false, disallowEmptySelection: false, onSelectionChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useListBox"><ListBoxExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useListBox` builds a `listbox` of options: arrow keys, Home, End and typeahead, single or multiple selection, and links. The items and selection live in `useListState`. [React Aria docs](https://react-aria.adobe.com/ListBox/useListBox)",
    partSource(source, 'ListBox'),
  ),
});

export const Example = meta.story({});
