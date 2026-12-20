import preview from '@abmex/storybook/preview';
import { DialogTitle } from '../../contract/__tests__/parts/Dialog';
import { Dialog } from './Dialog';

// Dialog.Title renders inside a Dialog (shown in place here, without its overlay) and labels it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Dialog/Title',
  component: DialogTitle,
  args: { children: 'Delete "Notes"?', size: 'lg', level: 2 },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] }, level: { control: { type: 'number', min: 1, max: 6 } }, className: { control: false }, style: { control: false } },
  render: (args) => (
    <Dialog className="max-w-80 border border-border rounded-base">
      <Dialog.Title {...args} />
      <Dialog.Description>This cannot be undone.</Dialog.Description>
    </Dialog>
  ),
});

export const Default = meta.story({});
