import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SearchField } from '../_harness/field';
import source from '../_harness/field.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSearchField',
  component: SearchField,
  args: { label: 'Search', defaultValue: 'React Aria', isDisabled: false, onSubmit: fn(), onClear: fn() },
  render: (args) => <HookExample hook="useSearchField"><SearchField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useSearchField` builds a search input: Enter submits, Escape clears, and it returns the props for a clear button; the value lives in `useSearchFieldState`. [React Aria docs](https://react-aria.adobe.com/SearchField/useSearchField)",
    partSource(source, 'SearchField'),
  ),
});

export const Example = meta.story({});
