import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TooltipTrigger } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTooltipTrigger',
  component: TooltipTrigger,
  args: { tooltip: 'Edit', delay: 1500, closeDelay: 500, isDisabled: false, onOpenChange: fn() },
  render: (args) => <HookExample hook="useTooltipTrigger" note="Hover or focus the button: the ring marks the trigger useTooltipTrigger wires."><TooltipTrigger {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTooltipTrigger` opens a tooltip on hover after a warm-up delay or at once on keyboard focus, closes it on Escape, press or blur, and links the trigger to it with `aria-describedby`. [React Aria docs](https://react-aria.adobe.com/Tooltip/useTooltipTrigger)",
    partSource(source, 'TooltipTrigger'),
  ),
});

export const Example = meta.story({});
