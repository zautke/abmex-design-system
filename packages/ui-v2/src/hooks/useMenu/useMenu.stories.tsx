import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuExample } from '../_harness/menu';
import source from '../_harness/menu.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useMenu',
  component: MenuExample,
  args: { 'aria-label': 'Actions', defaultOpen: false, onAction: fn(), onOpenChange: fn() },
  render: (args) => <HookExample hook="useMenu" note="Open the menu: the ring marks the element useMenu builds."><MenuExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useMenu` builds a `menu` of actions: arrow keys, typeahead, actions on items, and closing when an item is chosen. The items live in `useTreeState`. [React Aria docs](https://react-aria.adobe.com/Menu/useMenu)",
    partSource(source, 'Menu'),
  ),
});

export const Example = meta.story({});
