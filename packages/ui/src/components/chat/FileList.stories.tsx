import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { FileList, type FileListEntry } from './FileList';

const entries: FileListEntry[] = [
  { id: 'notes', name: 'notes.md', directory: 'docs/', sizeLabel: '4.2 KB', mime: 'text/markdown' },
  { id: 'diagram', name: 'diagram.png', directory: 'docs/images/', sizeLabel: '312 KB', mime: 'image/png' },
  { id: 'archive', name: 'export.zip', sizeLabel: '1.8 MB', mime: 'application/zip' },
  { id: 'config', name: 'settings.json', directory: 'config/', sizeLabel: '820 B', mime: 'application/json' },
];

const meta = preview.meta({
  title: 'ABMEX/UI/FileList',
  component: FileList,
  args: {
    entries,
    summary: '4 files · 2.1 MB',
    onDownload: fn(),
    onDownloadAll: fn(),
  },
  argTypes: {
    loading: { control: 'boolean' },
    allBusy: { control: 'boolean' },
  },
  decorators: [Story => <div style={{ maxWidth: '32rem' }}><Story /></div>],
});

export const Default = meta.story({});

export const Loading = meta.story({ args: { loading: true } });

export const LoadError = meta.story({ args: { error: 'Files could not be listed. Try again.' } });

export const Empty = meta.story({ args: { entries: [], summary: '0 files' } });

export const DownloadingOne = meta.story({ args: { busyId: 'diagram', status: 'Downloading diagram.png…' } });

export const DownloadingAll = meta.story({ args: { allBusy: true, status: 'Preparing archive…' } });

export const ActionError = meta.story({ args: { actionError: 'export.zip was not downloaded. Try again.' } });

export const ReadOnly = meta.story({ args: { onDownload: undefined, onDownloadAll: undefined, status: 'Read only' } });

export const ManyFiles = meta.story({
  // Thirty generated entries; the snippet shows the shape of one instead of printing all.
  parameters: { docs: { source: { code: `<FileList
  entries={entries} // 30 of { id, name: 'chapter-1.md', directory: 'book/', sizeLabel: '3 KB', mime: 'text/markdown' }
  summary="30 files · 1.4 MB"
/>` } } },
  args: {
    entries: Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `chapter-${i + 1}.md`, directory: 'book/', sizeLabel: `${(i + 1) * 3} KB`, mime: 'text/markdown' })),
    summary: '30 files · 1.4 MB',
  },
});
