import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TransportLogPanel, type TransportLogEntry } from './TransportLogPanel';

// Fixed timestamps keep the rendered times stable between runs.
const t0 = Date.UTC(2026, 0, 15, 9, 30, 0);

const entries: TransportLogEntry[] = [
  { id: 'e1', ts: t0, direction: 'out', channel: 'chat', label: 'send', sizeBytes: 182, payload: { type: 'message', role: 'user', content: 'Summarise notes.md' } },
  { id: 'e2', ts: t0 + 412, direction: 'in', channel: 'chat', label: 'start', sizeBytes: 64, payload: { type: 'start', model: 'model-a' } },
  { id: 'e3', ts: t0 + 1290, direction: 'in', channel: 'chat', label: 'delta', sizeBytes: 96, payload: { type: 'delta', text: 'The notes describe a release plan' } },
  { id: 'e4', ts: t0 + 2875, direction: 'in', channel: 'chat', label: 'done', sizeBytes: 120, payload: { type: 'done', usage: { input: 812, output: 64 } } },
];

const meta = preview.meta({
  title: 'ABMEX/UI/Chat/TransportLogPanel',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Chat/TransportLogPanel in @abmex/ai' } },
  component: TransportLogPanel,
  args: { entries, onClear: fn() },
  argTypes: { title: { control: 'text' } },
  decorators: [Story => <div style={{ display: 'flex', flexDirection: 'column', height: '22rem', maxWidth: '40rem' }}><Story /></div>],
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { entries: [] } });

export const ReadOnly = meta.story({ args: { onClear: undefined } });

export const MinimalEntries = meta.story({
  args: { entries: [{ id: 'm1', ts: t0, payload: 'ping' }, { id: 'm2', ts: t0 + 30, payload: null }] },
});

export const ManyEntries = meta.story({
  // Thirty generated entries; the snippet shows the shape of one instead of printing all.
  parameters: { docs: { source: { code: `<TransportLogPanel
  title="Socket log"
  entries={entries} // 30 of { id, ts, direction: 'in' | 'out', channel: 'socket', sizeBytes, payload }
/>` } } },
  args: {
    title: 'Socket log',
    entries: Array.from({ length: 30 }, (_, i) => ({ id: `n${i}`, ts: t0 + i * 250, direction: i % 2 ? 'in' : 'out', channel: 'socket', sizeBytes: 40 + i, payload: { seq: i } })),
  },
});

/** Clear asks for confirmation; only the second Clear empties the buffer. */
export const ClearFlow = meta.story({
  render: function Render(args) {
    const [list, setList] = useState(args.entries);
    return <TransportLogPanel {...args} entries={list} onClear={() => { setList([]); args.onClear?.(); }} />;
  },
});
