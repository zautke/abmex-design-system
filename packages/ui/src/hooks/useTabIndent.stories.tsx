import { useRef, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { useTabIndent } from './useTabIndent';
import type { TabIndentSpaces } from './useTabIndent';

function Harness({ spaces }: { spaces: TabIndentSpaces }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState('function example() {\nreturn 1;\n}');
  const onKeyDown = useTabIndent(ref, value, setValue, spaces);
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)', width: '28rem', color: 'var(--fg)' }}>
      <p style={{ margin: 0 }}>Tab inserts {spaces} spaces. Shift+Tab keeps its native behaviour and moves focus out.</p>
      <textarea
        ref={ref}
        aria-label="Code"
        value={value}
        rows={5}
        onChange={e => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        style={{ fontFamily: 'var(--font-mono)', background: 'var(--code-bg)', color: 'var(--fg-strong)', border: '1px solid var(--border)', padding: 'calc(var(--spacing) * 2)' }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Hooks/useTabIndent',
  args: { spaces: 2 as TabIndentSpaces },
  argTypes: { spaces: { control: 'inline-radio', options: [2, 4] } },
  render: args => <Harness spaces={args.spaces} />,
});

export const Default = meta.story({});

export const FourSpaces = meta.story({ args: { spaces: 4 } });
