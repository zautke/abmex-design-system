import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '@heroui/react';
import { Paperclip, Settings2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/motion';
import type { ComposerAttachment } from './AttachmentStrip';
import { PromptComposer, type PromptComposerProps } from './PromptComposer';

const thumb = (shape: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" fill-opacity="0.15"/>${shape}</svg>`,
  )}`;

const sampleAttachments: ComposerAttachment[] = [
  { id: 'a1', name: 'diagram.png', status: 'ready', previewUrl: thumb('<circle cx="28" cy="28" r="16" fill-opacity="0.6"/>') },
  { id: 'a2', name: 'photo.jpg', status: 'pending' },
];

// The composer is fully controlled: the harness owns the text and the
// attachments, clears the text on send, and turns pasted or dropped images into
// in-memory object URLs (revoked again when the chip is dropped).
function Harness({ value: initialValue, attachments: initialAttachments = [], onChange, onSend, onFiles, onRemoveAttachment, ...rest }: PromptComposerProps) {
  const [value, setValue] = useState(initialValue);
  const [attachments, setAttachments] = useState(initialAttachments);
  const urls = useRef(new Set<string>());

  useEffect(() => setValue(initialValue), [initialValue]);
  useEffect(() => {
    const owned = urls.current;
    return () => owned.forEach(url => URL.revokeObjectURL(url));
  }, []);

  const drop = (id: string) =>
    setAttachments(list => {
      const gone = list.find(a => a.id === id);
      if (gone?.previewUrl && urls.current.delete(gone.previewUrl)) URL.revokeObjectURL(gone.previewUrl);
      return list.filter(a => a.id !== id);
    });

  return (
    <div style={{ width: '32rem', background: 'var(--bg)' }}>
      <PromptComposer
        {...rest}
        value={value}
        attachments={attachments}
        onChange={next => {
          onChange(next);
          setValue(next);
        }}
        onSend={text => {
          onSend(text);
          setValue('');
          setAttachments([]);
        }}
        onFiles={files => {
          onFiles?.(files);
          setAttachments(list => [
            ...list,
            ...files.map(file => {
              const previewUrl = URL.createObjectURL(file);
              urls.current.add(previewUrl);
              return { id: `${file.name}-${previewUrl}`, name: file.name, previewUrl, status: 'ready' as const };
            }),
          ]);
        }}
        onRemoveAttachment={id => {
          onRemoveAttachment?.(id);
          const current = attachments.find(a => a.id === id);
          if (!current || current.status === 'removing' || prefersReducedMotion()) drop(id);
          else setAttachments(list => list.map(a => (a.id === id ? { ...a, status: 'removing' as const } : a)));
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Composer/PromptComposer',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Composer/PromptComposer in @abmex/ai' } },
  component: PromptComposer,
  args: {
    value: '',
    streaming: false,
    disabled: false,
    shiftEnterToSend: false,
    onChange: fn(),
    onSend: fn(),
    onStop: fn(),
    onFiles: fn(),
    onRemoveAttachment: fn(),
    onHistoryUp: fn(),
    onHistoryDown: fn(),
    onCancelHistoryNavigation: fn(),
  },
  argTypes: {
    value: { control: 'text' },
    placeholder: { control: 'text' },
    streaming: { control: 'boolean' },
    disabled: { control: 'boolean' },
    shiftEnterToSend: { control: 'boolean' },
    leading: { control: false },
    trailing: { control: false },
  },
  render: args => <Harness {...args} />,
});

export const Default = meta.story({});

export const WithText = meta.story({ args: { value: 'Summarise the attached notes in three bullet points.' } });

/** While streaming the send button becomes a stop button and the textarea locks. */
export const Streaming = meta.story({ args: { value: '', streaming: true } });

export const Disabled = meta.story({ args: { disabled: true } });

export const ShiftEnterToSend = meta.story({ args: { shiftEnterToSend: true } });

export const CustomPlaceholder = meta.story({ args: { placeholder: 'Reply to the example project…' } });

/** A pending attachment holds the send button disabled until it is ready. */
export const WithAttachments = meta.story({ args: { attachments: sampleAttachments, value: 'What does this diagram show?' } });

export const LongContent = meta.story({
  args: {
    value: Array.from(
      { length: 12 },
      (_, i) => `Line ${i + 1}: the textarea grows with its content up to a fixed height, then scrolls.`,
    ).join('\n'),
  },
});

export const WithToolbar = meta.story({
  args: {
    leading: (
      <>
        <Button isIconOnly size="sm" variant="ghost" aria-label="Attach image">
          <Paperclip size={16} />
        </Button>
        <Button isIconOnly size="sm" variant="ghost" aria-label="Composer settings">
          <Settings2 size={16} />
        </Button>
      </>
    ),
  },
});
