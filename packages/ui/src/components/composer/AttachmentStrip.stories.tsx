import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { useState } from 'react';
import { prefersReducedMotion } from '../../utils/motion';
import { AttachmentStrip, type AttachmentStripProps, type ComposerAttachment } from './AttachmentStrip';

// In-memory thumbnails: inline SVG data URLs, no network. Shapes use the default
// fill at different opacities so no colour value is written here.
const thumb = (shape: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" fill-opacity="0.15"/>${shape}</svg>`,
  )}`;

const sample: ComposerAttachment[] = [
  { id: 'a1', name: 'diagram.png', status: 'ready', previewUrl: thumb('<circle cx="28" cy="28" r="16" fill-opacity="0.6"/>') },
  { id: 'a2', name: 'screenshot.png', status: 'ready', previewUrl: thumb('<rect x="10" y="14" width="36" height="28" rx="4" fill-opacity="0.5"/>') },
  { id: 'a3', name: 'photo.jpg', status: 'pending' },
  { id: 'a4', name: 'scan.heic', status: 'error', error: 'Could not read scan.heic. Try a PNG or JPEG.' },
];

const frame = { width: '24rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' };

// Host-side removal as the JSDoc describes: first × marks the chip `removing`
// (or drops it at once under reduced motion), the end of the pop-out drops it.
function StripHarness({ attachments: initial, onRemove, ...rest }: AttachmentStripProps) {
  const [attachments, setAttachments] = useState(initial);
  const remove = (id: string) => {
    onRemove?.(id);
    setAttachments(list => {
      const current = list.find(a => a.id === id);
      if (!current) return list;
      if (current.status === 'removing' || prefersReducedMotion()) return list.filter(a => a.id !== id);
      return list.map(a => (a.id === id ? { ...a, status: 'removing' as const } : a));
    });
  };
  return (
    <div style={frame}>
      <AttachmentStrip {...rest} attachments={attachments} onRemove={remove} />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Composer/AttachmentStrip',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Composer/AttachmentStrip in @abmex/ai' } },
  component: AttachmentStrip,
  args: { attachments: sample, onRemove: fn() },
  render: args => <StripHarness {...args} />,
});

export const Default = meta.story({});

export const Ready = meta.story({ args: { attachments: sample.slice(0, 2) } });

export const Pending = meta.story({
  args: { attachments: [{ id: 'p1', name: 'upload.png', status: 'pending' }] },
});

export const WithError = meta.story({
  args: { attachments: [{ id: 'e1', name: 'archive.tiff', status: 'error', error: 'Could not read archive.tiff. Try a PNG or JPEG.' }] },
});

/** Without `onRemove` the chips carry no × button. */
export const ReadOnly = meta.story({
  render: args => (
    <div style={frame}>
      <AttachmentStrip attachments={args.attachments} />
    </div>
  ),
});

export const Many = meta.story({
  args: {
    attachments: Array.from({ length: 9 }, (_, i) => ({
      id: `m${i}`,
      name: `image-${i + 1}.png`,
      status: 'ready' as const,
      previewUrl: thumb(`<circle cx="${12 + i * 4}" cy="28" r="10" fill-opacity="0.6"/>`),
    })),
  },
});

/** An empty list renders nothing at all. */
export const Empty = meta.story({ args: { attachments: [] } });
