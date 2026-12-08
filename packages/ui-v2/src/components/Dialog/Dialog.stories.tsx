import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { Modal } from '../Modal/Modal';
import { Popover } from '../Popover/Popover';
import { TextField } from '../TextField/TextField';
import { Dialog, DialogTrigger } from './Dialog';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Dialog',
  component: Dialog,
  args: { role: 'dialog', unstyled: false },
  argTypes: {
    role: { control: 'inline-radio', options: ['dialog', 'alertdialog'] },
    className: { control: false },
    style: { control: false },
    children: { control: false },
    render: { control: false },
  },
});

/** In a Modal: Title labels it, Close (slot "close") closes it. */
export const InModal = meta.story({
  render: (args) => (
    <DialogTrigger>
      <Button>Delete conversation</Button>
      <Modal>
        <Dialog {...args}>
          <Dialog.Title>Delete "Notes"?</Dialog.Title>
          <Dialog.Description>This cannot be undone.</Dialog.Description>
          <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 2)', justifyContent: 'flex-end' }}>
            <Dialog.Close>Cancel</Dialog.Close>
            <Dialog.Close variant="solid">Delete</Dialog.Close>
          </div>
        </Dialog>
      </Modal>
    </DialogTrigger>
  ),
});

/** Second composition: the same parts in a Popover, with a form and RAC's close render function. */
export const InPopover = meta.story({
  render: (args) => (
    <DialogTrigger>
      <Button variant="outline">Add label</Button>
      <Popover>
        <Dialog {...args}>
          {({ close }) => (
            <>
              <Dialog.Title size="md">New label</Dialog.Title>
              <TextField autoFocus><TextField.Label>Name</TextField.Label><TextField.Input /></TextField>
              <Button size="sm" onPress={close}>Save</Button>
            </>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  ),
});
