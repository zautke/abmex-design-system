import preview from '@abmex/storybook/preview';
import { DialogExample } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDialog',
  component: DialogExample,
  args: { role: 'dialog', isDismissable: true, defaultOpen: false },
  argTypes: { role: { control: 'inline-radio', options: ['dialog', 'alertdialog'] } },
  render: (args) => <HookExample hook="useDialog" note="Open the dialog: the ring marks the element useDialog builds."><DialogExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useDialog` gives a dialog its `dialog` or `alertdialog` role, labels it by its title, and moves focus into it when it opens. Pair it with `useModalOverlay` or `usePopover` for the overlay around it. [React Aria docs](https://react-aria.adobe.com/Modal/useModalOverlay)",
    partSource(source, 'Dialog'),
  ),
});

export const Example = meta.story({});
