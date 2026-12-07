import preview from '@abmex/storybook/preview';
import { JsonInspectorRow } from './JsonInspectorRow';

const listStyle = { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' as const, gap: 'calc(var(--spacing) * 2)', maxWidth: '40rem' };

const meta = preview.meta({
  title: 'ABMEX/Components/JsonInspectorRow',
  component: JsonInspectorRow,
  args: {
    label: 'message',
    sublabel: 'assistant',
    data: { id: 'msg-2', role: 'assistant', content: 'The summary is ready.', model: 'model-a', usage: { input: 812, output: 64 } },
  },
  decorators: [Story => <ul style={listStyle}><Story /></ul>],
});

export const Default = meta.story({});

export const NoSublabel = meta.story({ args: { label: 'notice', sublabel: undefined, data: { kind: 'notice', text: 'Reply stopped early' } } });

export const Primitive = meta.story({ args: { label: 'value', sublabel: undefined, data: 42 } });

export const Nested = meta.story({
  args: {
    label: 'tool_call',
    sublabel: 'assistant',
    data: {
      id: 'call-1',
      name: 'search_notes',
      arguments: { query: 'release plan', limit: 3, filters: { files: ['notes.md', 'todo.md'] } },
      result: [{ file: 'notes.md', line: 12 }, { file: 'notes.md', line: 48 }, { file: 'todo.md', line: 3 }],
    },
  },
});

export const Timeline = meta.story({
  render: () => (
    <>
      <JsonInspectorRow label="message" sublabel="user" data={{ role: 'user', content: 'Summarise notes.md' }} />
      <JsonInspectorRow label="model" data={{ model: 'model-a' }} />
      <JsonInspectorRow label="message" sublabel="assistant" data={{ role: 'assistant', content: 'The summary is ready.' }} />
    </>
  ),
});
