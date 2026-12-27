import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuExample } from '../_harness/menu';
import source from '../_harness/menu.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSubmenuTrigger',
  component: MenuExample,
  args: { 'aria-label': 'Actions', defaultOpen: false, onAction: fn(), onOpenChange: fn() },
  render: (args) => <HookExample hook="useSubmenuTrigger" note="Open the menu and hover or arrow right on Share: the ring marks the item useSubmenuTrigger turns into a submenu trigger."><MenuExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useSubmenuTrigger` turns a menu item into the trigger of a nested menu: it opens on hover, Enter or the arrow key toward the submenu, closes on the opposite arrow key, and keeps the pointer's path to the submenu open. [React Aria docs](https://react-aria.adobe.com/Menu/useMenu)",
    partSource(source, 'SubmenuTrigger'),
  ),
});

export const Example = meta.story({});
