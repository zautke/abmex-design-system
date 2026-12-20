import preview from '@abmex/storybook/preview';
import type { ReactElement } from 'react';
import type { QueuedToast } from 'react-aria-components/Toast';
import { ToastList as ToastListDocs } from '../../contract/__tests__/parts/Toast';
import { Toast, ToastQueue, ToastRegion } from './Toast';

interface Note { title: string; description?: string }

// ToastRegion.List renders only inside a ToastRegion and lists its toasts.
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
  title: 'ABMEX/UI-v2/Experimental/Toast/ToastList',
  component: ToastListDocs,
  args: { children: renderToast },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  parameters: {
    docs: {
      source: {
        code: `const queue = new ToastQueue<{ title: string; description?: string }>();
queue.add({ title: 'Export finished', description: '12 conversations saved as Markdown.' });

<ToastRegion queue={queue}>
  <ToastRegion.List>
    {({ toast }) => (
      <Toast toast={toast}>
        <Toast.Content>
          <Toast.Title>{toast.content.title}</Toast.Title>
          {toast.content.description && <Toast.Description>{toast.content.description}</Toast.Description>}
        </Toast.Content>
        <Toast.Close />
      </Toast>
    )}
  </ToastRegion.List>
</ToastRegion>`,
      },
    },
  },
  render: (args) => (
    <ToastRegion queue={queue}>
      <ToastRegion.List {...args} />
    </ToastRegion>
  ),
});

export const Default = meta.story({});
