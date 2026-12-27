import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text/Text';
import { useOverflowEdges, type OverflowAxis } from './index';

/** Calls useOverflowEdges on a scroll container; its data-overflow-* attributes colour the clipped edges. */
function OverflowEdgesDemo({ axis, items }: { axis: OverflowAxis; items: number }) {
  const { ref, edges } = useOverflowEdges(axis);
  const horizontal = axis === 'x';
  return (
    <div className="grid gap-2">
      <div
        ref={ref}
        role="group"
        aria-label="Scrollable items"
        tabIndex={0}
        className={`flex gap-2 overflow-auto rounded-base border-2 border-border p-2 outline-focus focus-visible:outline-2 ${horizontal ? 'w-96 flex-row data-[overflow-end=true]:border-e-primary data-[overflow-start=true]:border-s-primary' : 'h-48 w-48 flex-col data-[overflow-bottom=true]:border-b-primary data-[overflow-top=true]:border-t-primary'}`}
      >
        {Array.from({ length: items }, (_, i) => (
          <div key={i} className="flex-none rounded-base bg-surface-2 px-3 py-2 text-fg">Item {i + 1}</div>
        ))}
      </div>
      <Text className="font-mono" size="sm" role="status">start: {String(edges.start)} · end: {String(edges.end)}</Text>
      <Text tone="muted" size="sm">Scroll the box; a highlighted border marks an edge with clipped content.</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useOverflowEdges',
  args: { axis: 'x' as OverflowAxis, items: 14 },
  argTypes: { axis: { control: 'inline-radio', options: ['x', 'y'] }, items: { control: { type: 'range', min: 1, max: 30 } } },
  parameters: {
    docs: {
      description: {
        component: `**useOverflowEdges** tells you whether a scroll container clips content past its start and end edge. It returns \`ref\` (a callback ref for the container), \`edges\` (\`{ start, end }\`) and \`node\`, and writes \`data-overflow-start\`/\`-end\` (axis \`x\`) or \`data-overflow-top\`/\`-bottom\` (axis \`y\`) on the container, so CSS can fade or mark only the clipped edges. It re-measures on scroll, on resize and after every render, and reads right-to-left scrolling correctly.

An ABMEX hook, ported from \`@abmex/ui\` v1 with the same signature. React Aria has no equivalent (principle 6).

\`\`\`tsx
const { ref, edges } = useOverflowEdges('x');
<div ref={ref} className="overflow-auto border-2 data-[overflow-end=true]:border-e-primary">…</div>
\`\`\``,
      },
    },
  },
  render: ({ axis, items }) => <OverflowEdgesDemo axis={axis} items={items} />,
});

export const Default = meta.story({});
