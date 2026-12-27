import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { FileTrigger as FileTriggerDocs } from '../../contract/__tests__/parts/Reexports';
import { Button } from '../Button/Button';
import { FileTrigger } from './index';

// FileTrigger renders only a hidden file input: pressing the ABMEX Button inside it opens the
// browser's file picker.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/FileTrigger',
  component: FileTriggerDocs,
  args: { acceptedFileTypes: ['image/png', 'image/jpeg'], allowsMultiple: false, acceptDirectory: false, onSelect: fn() },
  argTypes: {
    acceptedFileTypes: { control: 'object' },
    defaultCamera: { control: 'inline-radio', options: [undefined, 'user', 'environment'] },
    children: { control: false },
  },
});

export const Default = meta.story({
  render: (args) => (
    <FileTrigger {...args}>
      <Button variant="outline">Choose an image</Button>
    </FileTrigger>
  ),
});

/** `onSelect` receives the FileList; the story lists the chosen file names. */
export const ShowsSelection = meta.story({
  args: { allowsMultiple: true, acceptedFileTypes: undefined },
  parameters: { docs: { source: { type: 'code' } } },
  render: (args) => {
    const [names, setNames] = useState<string[]>([]);
    return (
      <div className="flex flex-col items-start gap-2">
        <FileTrigger {...args} onSelect={(files) => setNames(Array.from(files ?? [], (file) => file.name))}>
          <Button variant="outline">Attach files</Button>
        </FileTrigger>
        <p className="text-sm text-fg-muted">{names.length ? names.join(', ') : 'No file chosen'}</p>
      </div>
    );
  },
});
