import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuExample } from '../_harness/menu';
import source from '../_harness/menu.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useMenuSection',
  component: MenuExample,
  args: { 'aria-label': 'Actions', defaultOpen: false, onAction: fn(), onOpenChange: fn() },
  render: (args) => <HookExample hook="useMenuSection" note="Open the menu: the ring marks the element useMenuSection builds."><MenuExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useMenuSection` groups menu items under a heading: a labelled `group` inside the menu. [React Aria docs](https://react-aria.adobe.com/Menu/useMenu)",
    partSource(source, 'MenuSection'),
  ),
});

export const Example = meta.story({});
