import preview from '@abmex/storybook/preview';
import { DialogDescription } from '../../contract/__tests__/parts/Dialog';
import { Dialog } from './Dialog';

// Dialog.Description renders inside a Dialog (shown in place here, without its overlay), under the Title.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Dialog/Description',
  component: DialogDescription,
  args: { children: 'This cannot be undone.', tone: 'muted', size: 'inherit' },
  argTypes: { tone: { control: 'inline-radio', options: ['inherit', 'muted', 'strong'] }, size: { control: 'inline-radio', options: ['inherit', 'sm', 'md', 'lg'] }, className: { control: false }, style: { control: false } },
  render: (args) => (
    <Dialog className="max-w-80 border border-border rounded-base">
      <Dialog.Title>Delete "Notes"?</Dialog.Title>
      <Dialog.Description {...args} />
    </Dialog>
  ),
});

export const Default = meta.story({});
