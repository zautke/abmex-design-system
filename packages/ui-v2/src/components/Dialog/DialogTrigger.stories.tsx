import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { DialogTrigger as DialogTriggerDocs } from '../../contract/__tests__/parts/Dialog';
import { Button } from '../Button/Button';
import { Popover } from '../Popover/Popover';
import { Dialog, DialogTrigger } from './Dialog';

// DialogTrigger pairs the Button with the overlay (a Popover here, or a Modal); the controls drive its open state.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Dialog/DialogTrigger',
  component: DialogTriggerDocs,
  // `children` (the trigger and its overlay) is required; the render writes them out.
  args: { children: undefined, defaultOpen: false, onOpenChange: fn() },
  argTypes: { isOpen: { control: 'boolean' }, children: { control: false } },
  render: (args) => (
    <DialogTrigger {...args}>
      <Button>Rename</Button>
      <Popover>
        <Dialog>
          <Dialog.Title size="md">Rename "Notes"</Dialog.Title>
          <Dialog.Close>Done</Dialog.Close>
        </Dialog>
      </Popover>
    </DialogTrigger>
  ),
});

export const Default = meta.story({});
