import { useMemo, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { Button } from '../primitives/foundation/Button';
import { MerlynUIProvider } from '../provider';
import type { TransportDebugAdapter, TransportDebugEntry } from '../adapters/transportDebug';
import type { DbConversationItem } from '../types/conversation';
import { useChatPaneController } from './useChatPaneController';

const history: DbConversationItem[] = [
  { id: 'm1', kind: 'chat', role: 'user', content: 'Summarise the release notes.', createdAt: 1, conversationId: 'c1' },
  { id: 'm2', kind: 'chat', role: 'assistant', content: 'Three fixes and one new token category.', createdAt: 2, conversationId: 'c1' },
];

// In-memory transport buffer standing in for a host's debug adapter.
function createBuffer(): TransportDebugAdapter & { push(entry: TransportDebugEntry): void } {
  let entries: readonly TransportDebugEntry[] = [];
  const listeners = new Set<(e: readonly TransportDebugEntry[]) => void>();
  const emit = () => listeners.forEach(cb => cb(entries));
  return {
    entries: () => entries,
    subscribe: cb => { listeners.add(cb); return () => listeners.delete(cb); },
    clear: () => { entries = []; emit(); },
    push: entry => { entries = [...entries, entry]; emit(); },
  };
}

function Harness({ scopeId }: { scopeId?: string | null }) {
  const pane = useChatPaneController({ history, scopeId });
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)', color: 'var(--fg)', fontFamily: 'var(--font-mono)' }}>
      <div>history: {pane.history.length} items</div>
      <div>isJsonFormat: {String(pane.isJsonFormat)}</div>
      <div>transportEntries: {pane.transportEntries.length}</div>
      <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 2)' }}>
        <Button options={{ size: 'sm', variant: 'outline' }} onAction={pane.toggleJsonFormat}>Toggle JSON view</Button>
        <Button options={{ size: 'sm', variant: 'outline' }} onAction={() => pane.clearTransport?.()} disabled={!pane.clearTransport}>Clear transport log</Button>
      </div>
    </div>
  );
}

function WithAdapter({ scopeId }: { scopeId?: string | null }) {
  const buffer = useMemo(createBuffer, []);
  const [n, setN] = useState(0);
  return (
    <MerlynUIProvider value={{ transportDebug: buffer }}>
      <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)' }}>
        <Button options={{ size: 'sm' }} style={{ justifySelf: 'start' }} onAction={() => { setN(n + 1); buffer.push({ id: `e${n}`, ts: n, payload: { n }, direction: 'request', scopeId: n % 2 ? 'c2' : 'c1' }); }}>
          Record a request (alternates scope c1 and c2)
        </Button>
        <Harness scopeId={scopeId} />
      </div>
    </MerlynUIProvider>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Hooks/useChatPaneController',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Hooks/useChatPaneController in @abmex/ai' } },
  args: { scopeId: 'c1' },
  argTypes: { scopeId: { control: 'inline-radio', options: ['c1', 'c2', null, undefined] } },
  render: args => <WithAdapter scopeId={args.scopeId} />,
});

export const Default = meta.story({});

export const Unscoped = meta.story({ args: { scopeId: undefined } });

export const NoAdapter = meta.story({ render: () => <Harness /> });
