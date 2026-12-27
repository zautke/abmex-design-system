import { useRef, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { useReadlineKeys } from './useReadlineKeys';

function Harness({ initial }: { initial: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(initial);
  const [last, setLast] = useState('none');
  const onKeyDown = useReadlineKeys(ref, value, setValue);
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)', width: '28rem', color: 'var(--fg)' }}>
      <p style={{ margin: 0 }}>Try Ctrl+A, Ctrl+E, Ctrl+K, Ctrl+U, Ctrl+W, Ctrl+Y, Alt+B and Alt+F.</p>
      <textarea
        ref={ref}
        aria-label="Text with readline keys"
        value={value}
        rows={3}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => { if (e.ctrlKey || e.altKey) setLast(`${e.ctrlKey ? 'Ctrl' : 'Alt'}+${e.key.toUpperCase()}`); onKeyDown(e); }}
        style={{ background: 'var(--field)', color: 'var(--fg-strong)', border: '1px solid var(--border)', padding: 'calc(var(--spacing) * 2)' }}
      />
      <output style={{ fontFamily: 'var(--font-mono)' }}>last key: {last} · length: {value.length}</output>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Hooks/useReadlineKeys',
  args: { initial: 'The quick brown fox jumps over the lazy dog' },
  render: args => <Harness initial={args.initial} />,
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { initial: '' } });
