import preview from '@abmex/storybook/preview';
import { ImageGallery, ImageTile } from './RichContent';

// Local, colourless SVG so the story needs no network and no raw colour values.
const picture = (label: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="128" viewBox="0 0 200 128"><rect width="200" height="128" fill-opacity="0.35"/><g style="filter:invert(1)"><circle cx="56" cy="44" r="16" fill-opacity="0.6"/><path d="M0 128 L70 64 L112 100 L146 76 L200 116 V128 Z" fill-opacity="0.45"/></g><text x="100" y="24" font-family="sans-serif" font-size="12" text-anchor="middle" fill-opacity="0.8" style="filter:invert(1)">${label}</text></svg>`,
  )}`;

const meta = preview.meta({
  title: 'ABMEX/Components/ImageGallery',
  component: ImageGallery,
  args: {
    children: (
      <>
        <ImageTile src={picture('diagram.svg')} alt="Diagram of the example flow" />
        <ImageTile src={picture('screen-1.png')} alt="First screen of the example app" />
        <ImageTile src={picture('screen-2.png')} alt="Second screen of the example app" badge="Excluded" muted />
      </>
    ),
  },
});

export const Default = meta.story({});

export const WithUnavailable = meta.story({
  args: {
    children: (
      <>
        <ImageTile src={picture('chart.png')} alt="Chart of weekly usage" />
        <ImageTile alt="Upload that failed" />
        <ImageTile alt="Upload in progress" placeholder="Uploading…" />
      </>
    ),
  },
});

export const Single = meta.story({
  args: { children: <ImageTile src={picture('photo.jpg')} alt="Example photo" /> },
});

export const Empty = meta.story({ args: { children: undefined } });
