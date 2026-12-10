import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { PreviewTrigger } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/usePreviewTrigger',
  component: PreviewTrigger,
  args: { children: 'React Aria is a library of unstyled React components and hooks.', delay: 600, closeDelay: 200, isDisabled: false, onOpenChange: fn() },
  argTypes: { children: { control: 'text' } },
  render: (args) => <HookExample hook="usePreviewTrigger" note="Hover or focus the link: the ring marks the trigger usePreviewTrigger wires; its non-modal preview popover may hold interactive content."><PreviewTrigger {...args} /></HookExample>,
  parameters: hookParameters(
    "`usePreviewTrigger` opens a non-modal preview popover from a link on hover, keyboard focus (after a delay) or long press, keeps it open while the pointer travels to it, and lets Tab move into it. [React Aria docs](https://react-aria.adobe.com/PreviewTrigger)",
    partSource(source, 'PreviewTrigger'),
  ),
});

export const Example = meta.story({});
