import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { Button } from '../../components/Button/Button';
import { Toast, ToastQueue, ToastRegion } from './Toast';

interface Note { title: string; description?: string }

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Experimental/Toast',
  // ToastRegion needs a queue and a render function, which a story owns; the control is ABMEX's `unstyled`.
  args: { unstyled: false },
  argTypes: { unstyled: { control: 'boolean' } },
});

const toastCode = `import { Toast, ToastQueue, ToastRegion } from '@abmex/ui-v2/experimental/Toast';

const queue = new ToastQueue<{ title: string; description?: string }>({ maxVisibleToasts: 3 });

export function Notifications() {
  return (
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
    </ToastRegion>
  );
}
`;

function Notes({ queue, unstyled }: { queue: ToastQueue<Note>; unstyled?: boolean }) {
  return (
    <ToastRegion queue={queue} unstyled={unstyled}>
      {({ toast }) => (
        <Toast toast={toast} unstyled={unstyled}>
          <Toast.Content>
            <Toast.Title>{toast.content.title}</Toast.Title>
            {toast.content.description && <Toast.Description>{toast.content.description}</Toast.Description>}
          </Toast.Content>
          <Toast.Close />
        </Toast>
      )}
    </ToastRegion>
  );
}

/** A button queues a toast; it closes after five seconds, on Close, or from the keyboard (F6, Tab, Enter). Experimental: RAC ships the pattern as UNSTABLE_*. */
export const Default = meta.story({
  parameters: {
    docs: {
      source: {
        code: `${toastCode}
// Anywhere in the app:
<Button onPress={() => queue.add({ title: 'Saved', description: 'Your changes are live.' }, { timeout: 5000 })}>Save</Button>`,
      },
    },
  },
  render: function Render(args) {
    const [queue] = useState(() => new ToastQueue<Note>({ maxVisibleToasts: 3 }));
    return (
      <>
        <Button onPress={() => queue.add({ title: 'Saved', description: 'Your changes are live.' }, { timeout: 5000 })}>Save</Button>
        <Notes queue={queue} unstyled={args.unstyled} />
      </>
    );
  },
});

/** A toast already queued, so the region is visible on load (and in the accessibility scan). */
export const Visible = meta.story({
  parameters: {
    docs: {
      source: {
        code: `${toastCode}
queue.add({ title: 'Export finished', description: '12 conversations saved as Markdown.' });
queue.add({ title: 'Copied' });`,
      },
    },
  },
  render: function Render(args) {
    const [queue] = useState(() => {
      const q = new ToastQueue<Note>();
      q.add({ title: 'Export finished', description: '12 conversations saved as Markdown.' });
      q.add({ title: 'Copied' });
      return q;
    });
    return <Notes queue={queue} unstyled={args.unstyled} />;
  },
});
