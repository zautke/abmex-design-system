import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ApprovalRequest } from './RichContent';

const meta = preview.meta({
  title: 'ABMEX/Components/ApprovalRequest',
  component: ApprovalRequest,
  args: {
    heading: 'Run command?',
    children: <code>format --write src/notes.md</code>,
    onApprove: fn(),
    onReject: fn(),
  },
  decorators: [Story => <div style={{ maxWidth: '28rem' }}><Story /></div>],
});

export const Default = meta.story({});

export const CustomLabels = meta.story({
  args: { heading: 'Delete "Notes"?', approveLabel: 'Delete file', rejectLabel: 'Keep file', children: 'notes.md will be removed from Example project.' },
});

export const LongPayload = meta.story({
  args: {
    heading: 'Write file?',
    children: Array.from({ length: 20 }, (_, i) => `line ${i + 1}: example content for the file that will be written`).join('\n'),
  },
});

export const CustomActions = meta.story({
  args: {
    heading: 'Waiting for another reviewer',
    actions: <span>Decision pending</span>,
  },
});
