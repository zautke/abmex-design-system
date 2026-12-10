import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuExample } from '../_harness/menu';
import source from '../_harness/menu.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useMenuTrigger',
  component: MenuExample,
  args: { 'aria-label': 'Actions', defaultOpen: false, onAction: fn(), onOpenChange: fn() },
  render: (args) => <HookExample hook="useMenuTrigger"><MenuExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useMenuTrigger` wires a button to the menu it opens: `aria-haspopup`, `aria-expanded`, open on press or arrow keys with focus on the first or last item, and long press. [React Aria docs](https://react-aria.adobe.com/Menu/useMenu)",
    partSource(source, 'MenuButton'),
  ),
});

export const Example = meta.story({});
