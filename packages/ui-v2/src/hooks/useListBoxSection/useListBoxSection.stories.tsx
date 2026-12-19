import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ListBoxExample } from '../_harness/listbox';
import source from '../_harness/listbox.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useListBoxSection',
  component: ListBoxExample,
  args: { label: 'Groceries', selectionMode: 'multiple', selectionBehavior: 'toggle', shouldFocusWrap: false, disallowEmptySelection: false, onSelectionChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectionBehavior: { control: 'inline-radio', options: ['toggle', 'replace'] } },
  render: (args) => <HookExample hook="useListBoxSection"><ListBoxExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useListBoxSection` groups options of a listbox under a heading: a `presentation` list item, a labelled `group`, and the heading text. [React Aria docs](https://react-aria.adobe.com/ListBox/useListBox)",
    partSource(source, 'ListBoxSection'),
  ),
});

export const Example = meta.story({});
