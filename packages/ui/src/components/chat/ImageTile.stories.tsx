import preview from '@abmex/storybook/preview';
import { ImageGallery, ImageTile } from './RichContent';

// Local, colourless SVG so the story needs no network and no raw colour values.
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="128" viewBox="0 0 200 128"><rect width="200" height="128" fill-opacity="0.35"/><g style="filter:invert(1)"><circle cx="56" cy="44" r="16" fill-opacity="0.6"/><path d="M0 128 L70 64 L112 100 L146 76 L200 116 V128 Z" fill-opacity="0.45"/></g></svg>',
)}`;

// Actions overlay the tile: the badge is anchored to the tile's bottom-left corner.
const actionStyle = {
  position: 'absolute' as const,
  top: 'calc(var(--spacing) * 1)',
  right: 'calc(var(--spacing) * 1)',
  padding: 'calc(var(--spacing) * 0.5) calc(var(--spacing) * 2)',
  border: '1px solid var(--border)',
  borderRadius: '0.25rem',
  background: 'var(--surface)',
  color: 'var(--fg)',
  fontSize: '0.75rem',
};

const meta = preview.meta({
  title: 'ABMEX/Components/ImageTile',
  component: ImageTile,
  args: { src: picture, alt: 'Example screenshot' },
  argTypes: { muted: { control: 'boolean' } },
  decorators: [Story => <ImageGallery><Story /></ImageGallery>],
});

export const Default = meta.story({});

export const WithBadge = meta.story({ args: { badge: '1.2 MB' } });

export const Muted = meta.story({
  args: {
    muted: true,
    badge: 'Excluded',
    actions: <button type="button" style={actionStyle}>Include image</button>,
  },
});

export const Unavailable = meta.story({ args: { src: undefined, alt: 'Missing image' } });

export const CustomPlaceholder = meta.story({
  args: { src: undefined, alt: 'Image being prepared', placeholder: 'Preparing preview…' },
});
