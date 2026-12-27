import preview from '@abmex/storybook/preview';
import { ToastExample } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useToastRegion',
  component: ToastExample,
  args: { maxVisibleToasts: 3, initialToast: 'Files uploaded', timeout: 0 },
  render: (args) => <HookExample hook="useToastRegion"><ToastExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useToastRegion` builds the landmark region that holds the visible toasts: F6 reaches it, focus is restored when the last toast closes, and timers pause while the user is in it. [React Aria docs](https://react-aria.adobe.com/Toast/useToast)",
    partSource(source, 'ToastRegion'),
  ),
});

export const Example = meta.story({});
