import preview from '@abmex/storybook/preview';
import { TaskList, type TaskItem } from './RichContent';

const plan: TaskItem[] = [
  { id: 'read', text: 'Read the project notes', status: 'done' },
  { id: 'outline', text: 'Draft an outline for the summary', status: 'done' },
  { id: 'write', text: 'Write the summary section by section', status: 'in_progress' },
  { id: 'review', text: 'Check the summary against the notes', status: 'pending' },
  { id: 'publish', text: 'Save the summary as notes.md', status: 'pending' },
];

const meta = preview.meta({
  title: 'ABMEX/Components/TaskList',
  component: TaskList,
  args: { items: plan },
});

export const Default = meta.story({});

export const AllPending = meta.story({
  args: { items: plan.map(item => ({ ...item, status: 'pending' as const })) },
});

export const AllDone = meta.story({
  args: { items: plan.map(item => ({ ...item, status: 'done' as const })) },
});

export const CustomItems = meta.story({
  args: {
    renderItem: item => <strong>{item.text}</strong>,
    statusLabels: { pending: 'not started', in_progress: 'working', done: 'finished' },
  },
});

export const LongText = meta.story({
  args: {
    items: [
      {
        id: 'long',
        text: 'Compare every section of the draft with the source notes, list each claim that has no source, and propose a short rewrite for each one so the reviewer can accept or reject it in one pass',
        status: 'in_progress',
      },
      { id: 'short', text: 'Send the list to the reviewer', status: 'pending' },
    ],
  },
});
