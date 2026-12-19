import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { PopoverExample } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/usePopover',
  component: PopoverExample,
  args: { placement: 'bottom', defaultOpen: false, onOpenChange: fn() },
  argTypes: { placement: { control: 'select', options: ['bottom', 'bottom start', 'top', 'start', 'end'] } },
  render: (args) => <HookExample hook="usePopover" note="Open the popover: the ring marks the element usePopover builds."><PopoverExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`usePopover` positions an overlay against its trigger, flips and shifts it to stay in view, closes it on Escape, a press outside or scroll, and hides the rest of the page from assistive technology while it is open. [React Aria docs](https://react-aria.adobe.com/Popover/usePopover)",
    partSource(source, 'Popover'),
  ),
});

export const Example = meta.story({});
