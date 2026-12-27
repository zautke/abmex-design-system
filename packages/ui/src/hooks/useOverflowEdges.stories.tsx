import preview from '@abmex/storybook/preview';
import { useOverflowEdges } from './useOverflowEdges';
import type { OverflowAxis } from './useOverflowEdges';

function Harness({ axis }: { axis: OverflowAxis }) {
  const { ref, edges } = useOverflowEdges(axis);
  const horizontal = axis === 'x';
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)', color: 'var(--fg)' }}>
      <output style={{ fontFamily: 'var(--font-mono)' }}>start: {String(edges.start)} · end: {String(edges.end)}</output>
      <div
        ref={ref}
        tabIndex={0}
        aria-label="Scrollable list"
        style={{ display: 'flex', flexDirection: horizontal ? 'row' : 'column', gap: 'calc(var(--spacing) * 2)', overflow: 'auto', width: horizontal ? '24rem' : '12rem', height: horizontal ? 'auto' : '12rem', border: '1px solid var(--border)', padding: 'calc(var(--spacing) * 2)' }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} style={{ flex: 'none', padding: 'calc(var(--spacing) * 2)', background: 'var(--surface-2)' }}>Item {i + 1}</div>
        ))}
      </div>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Hooks/useOverflowEdges',
  args: { axis: 'x' as OverflowAxis },
  argTypes: { axis: { control: 'inline-radio', options: ['x', 'y'] } },
  render: args => <Harness axis={args.axis} />,
});

export const Default = meta.story({});

export const Vertical = meta.story({ args: { axis: 'y' } });
