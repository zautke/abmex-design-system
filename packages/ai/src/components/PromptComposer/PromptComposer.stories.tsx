import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { IconButton } from '@abmex/ui-v2/IconButton';
import { useEffect, useRef, useState } from 'react';
import type { ComposerAttachment } from '../AttachmentStrip';
import { PromptComposer, type PromptComposerProps } from './PromptComposer';

const thumb = (shape: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" fill-opacity="0.15"/>${shape}</svg>`,
  )}`;

const sampleAttachments: ComposerAttachment[] = [
  { id: 'a1', name: 'diagram.png', status: 'ready', previewUrl: thumb('<circle cx="28" cy="28" r="16" fill-opacity="0.6"/>') },
  { id: 'a2', name: 'photo.jpg', status: 'pending' },
];

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Paperclip() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

function Sliders() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 7h-9" />
      <path d="M14 17H5" />
      <circle cx="17" cy="17" r="3" />
      <circle cx="7" cy="7" r="3" />
    </svg>
  );
}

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
    return () => owned.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const drop = (id: string) =>
    setAttachments((list) => {
      const gone = list.find((a) => a.id === id);
      if (gone?.previewUrl && urls.current.delete(gone.previewUrl)) URL.revokeObjectURL(gone.previewUrl);
      return list.filter((a) => a.id !== id);
    });

  return (
    <div className="w-lg bg-bg">
      <PromptComposer
        {...rest}
        value={value}
        attachments={attachments}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
        onSend={(text) => {
          onSend(text);
          setValue('');
          setAttachments([]);
        }}
        onFiles={(files) => {
          onFiles?.(files);
          setAttachments((list) => [
            ...list,
            ...files.map((file) => {
              const previewUrl = URL.createObjectURL(file);
              urls.current.add(previewUrl);
              return { id: `${file.name}-${previewUrl}`, name: file.name, previewUrl, status: 'ready' as const };
            }),
          ]);
        }}
        onRemoveAttachment={(id) => {
          onRemoveAttachment?.(id);
          const current = attachments.find((a) => a.id === id);
          if (!current || current.status === 'removing' || reducedMotion()) drop(id);
          else setAttachments((list) => list.map((a) => (a.id === id ? { ...a, status: 'removing' as const } : a)));
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/AI/Composer/PromptComposer',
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
    className: { control: false },
    ref: { control: false },
  },
  render: (args) => <Harness {...args} />,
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
        <IconButton label="Attach image" icon={<Paperclip />} size="md" />
        <IconButton label="Composer settings" icon={<Sliders />} size="md" />
      </>
    ),
  },
});
