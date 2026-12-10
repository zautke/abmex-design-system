import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { DropZone } from '../../components/DropZone/DropZone';
import { Text } from '../../components/Text/Text';
import { useDrag } from './index';

type Operation = 'copy' | 'move' | 'link';

/** Calls useDrag on a chip; an ABMEX DropZone shows what arrives. */
function DragDemo({ text, operation }: { text: string; operation: Operation }) {
  const [dropped, setDropped] = useState<string[]>([]);
  const { dragProps, isDragging } = useDrag({ getItems: () => [{ 'text/plain': text }], getAllowedDropOperations: () => [operation] });
  return (
    <div className="grid max-w-80 gap-2">
      <div {...dragProps} role="button" tabIndex={0} data-dragging={isDragging || undefined} className="justify-self-start rounded-base border border-border bg-surface-2 px-3 py-1 text-fg outline-focus focus-visible:outline-2 data-dragging:opacity-50">
        {text}
      </div>
      <DropZone
        onDrop={async (event) => {
          const texts = await Promise.all(event.items.filter((item) => item.kind === 'text').map((item) => item.getText('text/plain')));
          setDropped((all) => [...all, ...texts]);
        }}
      >
        <Text slot="label">{dropped.length ? `Dropped: ${dropped.join(', ')}` : 'Drop the chip here'}</Text>
      </DropZone>
      <Text tone="muted" size="sm">Drag with a pointer, or focus the chip, press Enter, Tab to the drop zone and press Enter.</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDrag',
  args: { text: 'Quarterly report', operation: 'copy' as Operation },
  argTypes: { operation: { control: 'inline-radio', options: ['copy', 'move', 'link'] } },
  parameters: {
    docs: {
      description: {
        component: `**useDrag** makes any element a drag source for pointer, keyboard and screen reader users. \`getItems\` returns the data to carry (one object per item, keyed by MIME type); \`getAllowedDropOperations\` limits what a target may do with it; \`onDragStart\`, \`onDragMove\` and \`onDragEnd\` report progress. Spread \`dragProps\` on the element and give it a role and a tab stop. For draggable collections use \`useDragAndDrop\` instead.

From React Aria through React Aria Components (\`react-aria-components/useDrag\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [useDrag](https://react-aria.adobe.com/useDrag).

\`\`\`tsx
const { dragProps, isDragging } = useDrag({ getItems: () => [{ 'text/plain': 'Quarterly report' }] });
<div {...dragProps} role="button" tabIndex={0}>Quarterly report</div>
\`\`\``,
      },
    },
  },
  render: ({ text, operation }) => <DragDemo text={text} operation={operation} />,
});

export const Default = meta.story({});
