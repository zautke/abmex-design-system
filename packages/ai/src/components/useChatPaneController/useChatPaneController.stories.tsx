import { useMemo, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { Button } from '@abmex/ui-v2/Button';
import { AdapterProvider, type TransportDebugAdapter, type TransportDebugEntry } from '../AdapterProvider';
import { useChatPaneController } from './useChatPaneController';

const history = [
  { id: 'm1', role: 'user', content: 'Summarise the release notes.' },
  { id: 'm2', role: 'assistant', content: 'Three fixes and one new token category.' },
];

// In-memory transport buffer standing in for a host's debug adapter.
function createBuffer(): TransportDebugAdapter & { push(entry: TransportDebugEntry): void } {
  let entries: readonly TransportDebugEntry[] = [];
  const listeners = new Set<(e: readonly TransportDebugEntry[]) => void>();
  const emit = () => listeners.forEach((cb) => cb(entries));
  return {
    entries: () => entries,
    subscribe: (cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    clear: () => { entries = []; emit(); },
    push: (entry) => { entries = [...entries, entry]; emit(); },
  };
}

function Harness({ scopeId }: { scopeId?: string | null | undefined }) {
  const pane = useChatPaneController({ history, scopeId });
  return (
    <div className="grid gap-2 font-mono text-fg">
      <div>history: {pane.history.length} items</div>
      <div>isJsonFormat: {String(pane.isJsonFormat)}</div>
      <div>transportEntries: {pane.transportEntries.length}</div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onPress={pane.toggleJsonFormat}>Toggle JSON view</Button>
        <Button size="sm" variant="outline" onPress={() => pane.clearTransport?.()} isDisabled={!pane.clearTransport}>Clear transport log</Button>
      </div>
    </div>
  );
}

function WithAdapter({ scopeId }: { scopeId?: string | null | undefined }) {
  const buffer = useMemo(createBuffer, []);
  const [n, setN] = useState(0);
  return (
    <AdapterProvider value={{ transportDebug: buffer }}>
      <div className="grid gap-3">
        <Button
          size="sm"
          className="justify-self-start"
          onPress={() => { setN(n + 1); buffer.push({ id: `e${n}`, ts: n, payload: { n }, direction: 'request', scopeId: n % 2 ? 'c2' : 'c1' }); }}
        >
          Record a request (alternates scope c1 and c2)
        </Button>
        <Harness scopeId={scopeId} />
      </div>
    </AdapterProvider>
  );
}

const meta = preview.meta({
  title: 'ABMEX/AI/Hooks/useChatPaneController',
  args: { scopeId: 'c1' as string | null | undefined },
  argTypes: { scopeId: { control: 'inline-radio', options: ['c1', 'c2', null, undefined] } },
  render: (args) => <WithAdapter scopeId={args.scopeId} />,
});

export const Default = meta.story({});

export const Unscoped = meta.story({ args: { scopeId: undefined } });

export const NoAdapter = meta.story({ render: () => <Harness /> });
