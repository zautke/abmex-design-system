import preview from '@abmex/storybook/preview';
import { ToastExample } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useToast',
  component: ToastExample,
  args: { maxVisibleToasts: 3, initialToast: 'Files uploaded', timeout: 0 },
  render: (args) => <HookExample hook="useToast"><ToastExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useToast` builds one toast: the `alertdialog` role, its title and close button, and a pause of its timeout while it is hovered or focused. The queue lives in `useToastState`. [React Aria docs](https://react-aria.adobe.com/Toast/useToast)",
    partSource(source, 'Toast'),
  ),
});

export const Example = meta.story({});
