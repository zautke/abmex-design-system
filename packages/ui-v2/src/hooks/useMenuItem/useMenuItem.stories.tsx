import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuExample } from '../_harness/menu';
import source from '../_harness/menu.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useMenuItem',
  component: MenuExample,
  args: { 'aria-label': 'Actions', defaultOpen: false, onAction: fn(), onOpenChange: fn() },
  render: (args) => <HookExample hook="useMenuItem" note="Open the menu: the ring marks the element useMenuItem builds."><MenuExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useMenuItem` builds one `menuitem` (or `menuitemcheckbox` / `menuitemradio` with selection): press and keyboard actions, focus on hover, and closing the menu. [React Aria docs](https://react-aria.adobe.com/Menu/useMenu)",
    partSource(source, 'MenuItem'),
  ),
});

export const Example = meta.story({});
