import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { ToastTitle as ToastTitleDocs } from '../../contract/__tests__/parts/Toast';
import { Toast, ToastQueue, ToastRegion } from './Toast';

interface Note { title: string; description?: string }

// Toast.Title renders inside a Toast.Content and labels the toast.
// The queue is an object a story owns, so the Code panel shows the composition as written.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Experimental/Toast/Title',
  component: ToastTitleDocs,
  args: { tone: 'inherit', size: 'inherit' },
  argTypes: { className: { control: false }, style: { control: false }, tone: { control: 'inline-radio', options: ['inherit', 'muted', 'strong'] }, size: { control: 'inline-radio', options: ['inherit', 'sm', 'md', 'lg'] }, children: { control: false } },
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
  render: function Render(args) {
    const [queue] = useState(() => {
      const q = new ToastQueue<Note>();
      q.add({ title: 'Export finished', description: '12 conversations saved as Markdown.' });
      q.add({ title: 'Copied' });
      return q;
    });
    return (
      <ToastRegion queue={queue}>
        {({ toast }) => (
          <Toast toast={toast}>
            <Toast.Content>
              <Toast.Title {...args}>{toast.content.title}</Toast.Title>
              {toast.content.description && <Toast.Description>{toast.content.description}</Toast.Description>}
            </Toast.Content>
            <Toast.Close />
          </Toast>
        )}
      </ToastRegion>
    );
  },
});

export const Default = meta.story({});
