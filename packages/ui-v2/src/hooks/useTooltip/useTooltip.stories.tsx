import preview from '@abmex/storybook/preview';
import { TooltipTrigger } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTooltip',
  component: TooltipTrigger,
  args: { tooltip: 'Edit', defaultOpen: true, delay: 1500, isDisabled: false },
  render: (args) => <HookExample hook="useTooltip"><TooltipTrigger {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTooltip` gives the tooltip element its `tooltip` role and keeps it open while the pointer is over it. [React Aria docs](https://react-aria.adobe.com/Tooltip/useTooltipTrigger)",
    partSource(source, 'Tooltip'),
  ),
});

export const Example = meta.story({});
