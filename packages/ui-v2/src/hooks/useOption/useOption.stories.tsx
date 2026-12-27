import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ListBoxExample } from '../_harness/listbox';
import source from '../_harness/listbox.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useOption',
  component: ListBoxExample,
  args: { label: 'Groceries', selectionMode: 'multiple', selectionBehavior: 'toggle', shouldFocusWrap: false, disallowEmptySelection: false, onSelectionChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useOption"><ListBoxExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useOption` builds one `option` of a listbox: press and keyboard selection, focus, disabled state, and `aria-selected`. [React Aria docs](https://react-aria.adobe.com/ListBox/useListBox)",
    partSource(source, 'Option'),
  ),
});

export const Example = meta.story({});
