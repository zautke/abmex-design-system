import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { JsonConfigEditor, type JsonConfigEditorProps } from './JsonConfigEditor';

const CONFIG = JSON.stringify(
  {
    servers: {
      'server-a': { command: 'server-a', args: ['--stdio'] },
      'server-b': { url: 'https://example.com/mcp' },
    },
  },
  null,
  2,
);

function parseError(text: string): string | null {
  try {
    JSON.parse(text);
    return null;
  } catch (error) {
    return `Not valid JSON. ${(error as Error).message}`;
  }
}

// The editor validates nothing; the story plays the consumer: it parses the
// text, passes the message back as `error`, resets to the saved copy and reads
// imported files in memory.
function Consumer(args: JsonConfigEditorProps) {
  const [text, setText] = useState(args.text);
  const [saved, setSaved] = useState(args.text);
  useEffect(() => {
    setText(args.text);
    setSaved(args.text);
  }, [args.text]);
  return (
    <div style={{ width: '32rem', color: 'var(--fg)' }}>
      <JsonConfigEditor
        {...args}
        text={text}
        error={args.error ?? parseError(text)}
        onTextChange={next => {
          setText(next);
          args.onTextChange(next);
        }}
        onSave={() => {
          setSaved(text);
          args.onSave();
        }}
        onReset={() => {
          setText(saved);
          args.onReset();
        }}
        onImport={file => {
          args.onImport(file);
          void file.text().then(setText);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/JsonConfigEditor',
  component: JsonConfigEditor,
  args: {
    text: CONFIG,
    error: null,
    isLoaded: true,
    ariaLabel: 'Server config JSON',
    rows: 12,
    onTextChange: fn(),
    onSave: fn(),
    onReset: fn(),
    onExport: fn(),
    onImport: fn(),
  },
  argTypes: {
    isLoaded: { control: 'boolean' },
    rows: { control: { type: 'number', min: 3, max: 30 } },
  },
  render: args => <Consumer {...args} />,
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { text: '{}' } });

/** Parse errors come back as `error`; Save is disabled while it is set. */
export const Invalid = meta.story({ args: { text: '{\n  "servers": {\n    "server-a": \n  }\n}' } });

export const SchemaError = meta.story({
  args: { error: 'server-b needs either "command" or "url". Add one and save again.' },
});

export const Loading = meta.story({ args: { text: '', isLoaded: false } });

export const Compact = meta.story({ args: { rows: 5 } });
