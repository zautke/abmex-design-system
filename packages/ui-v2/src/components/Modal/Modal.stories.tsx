import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Dialog, DialogTrigger } from '../Dialog/Dialog';
import { Modal } from './Modal';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Modal',
  component: Modal,
  args: { isDismissable: true, isKeyboardDismissDisabled: false, unstyled: false, onOpenChange: fn() },
  argTypes: {
    isOpen: { control: false },
    slotProps: { control: false },
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  // The trigger owns the open state, so onOpenChange goes on DialogTrigger: RAC warns when a
  // Modal inside a trigger is given it.
  render: ({ onOpenChange, ...args }) => (
    <DialogTrigger onOpenChange={onOpenChange}>
      <Button>Open modal</Button>
      <Modal {...args}>
        <Dialog>
          <Dialog.Title>Rename project</Dialog.Title>
          <Dialog.Description>Names appear in links shared before the change.</Dialog.Description>
          <Dialog.Close>Done</Dialog.Close>
        </Dialog>
      </Modal>
    </DialogTrigger>
  ),
});

export const Default = meta.story({});
/** slotProps.overlay (OD-2): the backdrop is rendered by Modal; the consumer configures it here. */
export const OverlaySlotProps = meta.story({ args: { slotProps: { overlay: { className: 'backdrop-blur-sm' } } } });
