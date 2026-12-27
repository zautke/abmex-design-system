import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { DialogClose } from '../../contract/__tests__/parts/Dialog';
import { Dialog } from './Dialog';

// Dialog.Close renders inside a Dialog (shown in place here, without its overlay); in a
// Modal or Popover, pressing it closes the overlay (see the DialogTrigger story).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Dialog/Close',
  component: DialogClose,
  args: { children: 'Cancel', variant: 'outline', size: 'md', isDisabled: false, onPress: fn() },
  argTypes: { variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, className: { control: false }, style: { control: false } },
  render: (args) => (
    <Dialog className="max-w-80 border border-border rounded-base">
      <Dialog.Title>Delete "Notes"?</Dialog.Title>
      <Dialog.Close {...args} />
    </Dialog>
  ),
});

export const Default = meta.story({});
export const Solid = meta.story({ args: { children: 'Delete', variant: 'solid' } });
