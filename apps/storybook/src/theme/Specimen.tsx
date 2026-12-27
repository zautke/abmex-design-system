import { useState } from 'react';
import { Button, SegmentedControl, StatusDot, Text } from '@abmex/ui';
import type { CSSProperties, ReactNode } from 'react';

/** A small, fixed composition of system components, used to compare themes side by side. */
export function Specimen({ title }: { title: ReactNode }) {
  const [view, setView] = useState<'list' | 'grid'>('list');
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)', padding: 'calc(var(--spacing) * 5)', background: 'var(--bg)', color: 'var(--fg)', border: 'var(--border-width) solid var(--border)' }}>
      <Text options={{ tone: 'strong' }} style={{ fontWeight: 600 }}>{title}</Text>
      <div style={{ padding: 'calc(var(--spacing) * 3)', background: 'var(--surface)', border: 'var(--border-width) solid var(--border)', display: 'grid', gap: 'calc(var(--spacing) * 2)' }}>
        <Text>Deployment finished in 2 min</Text>
        <Text options={{ tone: 'muted' }}>Three checks passed, one skipped</Text>
        <span style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)', alignItems: 'center' }}>
          <StatusDot tone="success" label="Passed" /> <StatusDot tone="warning" label="Skipped" /> <StatusDot tone="danger" label="Failed" />
        </span>
      </div>
      <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 2)', flexWrap: 'wrap', alignItems: 'center' }}>
        <Button>Deploy</Button>
        <Button options={{ variant: 'outline' }}>Cancel</Button>
        <SegmentedControl label="View" size="sm" value={view} onChange={setView} options={[{ id: 'list', label: 'List' }, { id: 'grid', label: 'Grid' }]} />
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing)' }}>
        {['primary', 'danger', 'success', 'warning', 'info', 'emphasis'].map(intent => <span key={intent} title={intent} style={chip(intent)} />)}
      </div>
    </div>
  );
}

const chip = (intent: string): CSSProperties => ({ inlineSize: '1.5rem', blockSize: '1.5rem', background: `var(--${intent})`, borderRadius: 'var(--radius)' });
