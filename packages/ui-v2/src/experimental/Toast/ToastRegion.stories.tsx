import preview from '@abmex/storybook/preview';
import type { ReactElement } from 'react';
import type { QueuedToast } from 'react-aria-components/Toast';
import { ToastRegion as ToastRegionDocs } from '../../contract/__tests__/parts/Toast';
import { Toast, ToastQueue, ToastRegion } from './Toast';

interface Note { title: string; description?: string }

// ToastRegion shows a queue's toasts as a landmark (F6 reaches it).
// Two toasts are queued on load (no timeout), so the region shows. The queue and the
// render function are objects the story owns, so the Code panel shows the composition as written.
const queue = new ToastQueue<object>();
queue.add({ title: 'Export finished', description: '12 conversations saved as Markdown.' } satisfies Note);
queue.add({ title: 'Copied' } satisfies Note);

const renderToast = ({ toast }: { toast: QueuedToast<object> }): ReactElement => {
  const note = toast.content as Note;
  return (
    <Toast toast={toast}>
      <Toast.Content>
        <Toast.Title>{note.title}</Toast.Title>
        {note.description && <Toast.Description>{note.description}</Toast.Description>}
      </Toast.Content>
      <Toast.Close />
    </Toast>
  );
};

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Experimental/Toast/ToastRegion',
  component: ToastRegionDocs,
  args: { 'aria-label': 'Notifications', queue, children: renderToast },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, queue: { control: false }, render: { control: false } },
  parameters: {
    docs: {
      source: {
        code: `const queue = new ToastQueue<{ title: string; description?: string }>();
queue.add({ title: 'Export finished', description: '12 conversations saved as Markdown.' });

<ToastRegion queue={queue}>
  {({ toast }) => (
    <Toast toast={toast}>
      <Toast.Content>
        <Toast.Title>{toast.content.title}</Toast.Title>
        {toast.content.description && <Toast.Description>{toast.content.description}</Toast.Description>}
      </Toast.Content>
      <Toast.Close />
    </Toast>
  )}
</ToastRegion>`,
      },
    },
  },
  render: (args) => <ToastRegion {...args} />,
});

export const Default = meta.story({});
