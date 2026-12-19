import preview from '@abmex/storybook/preview';
import { ModalOverlay } from '../../contract/__tests__/parts/Modal';
import { Button } from '../Button/Button';
import { Dialog, DialogTrigger } from '../Dialog/Dialog';
import { Modal } from './Modal';

// Modal.Overlay is written around a Modal and renders only while it is open; open it with the button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Modal/ModalOverlay',
  component: ModalOverlay,
  args: { isDismissable: true, isKeyboardDismissDisabled: false, unstyled: false },
  argTypes: { isOpen: { control: false }, defaultOpen: { control: false }, className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <DialogTrigger>
      <Button>Open modal</Button>
      <Modal.Overlay {...args}>
        <Modal>
          <Dialog>
            <Dialog.Title>Rename project</Dialog.Title>
            <Dialog.Description>Names appear in links shared before the change.</Dialog.Description>
            <Dialog.Close>Done</Dialog.Close>
          </Dialog>
        </Modal>
      </Modal.Overlay>
    </DialogTrigger>
  ),
});

export const Default = meta.story({});
/** `className` as a function of RAC's render state: the backdrop blurs once it has entered. */
export const ClassNameFromState = meta.story({ args: { className: ({ isEntering }) => (isEntering ? '' : 'backdrop-blur-sm') } });
