import preview from '@abmex/storybook/preview';
import { useRef, useState } from 'react';
import { Text } from '../../components/Text/Text';
import { useDrag } from '../useDrag';
import { useDrop } from './index';

type Operation = 'copy' | 'move' | 'link' | 'cancel';

function Chip({ label }: { label: string }) {
  const { dragProps } = useDrag({ getItems: () => [{ 'text/plain': label }] });
  return <div {...dragProps} role="button" tabIndex={0} className="rounded-base border border-border bg-surface-2 px-3 py-1 text-fg outline-focus focus-visible:outline-2">{label}</div>;
}

/** Calls useDrop on a box that lists what is dropped on it; two chips are drag sources. */
function DropDemo({ operation }: { operation: Operation }) {
  const ref = useRef<HTMLDivElement>(null);
  const [dropped, setDropped] = useState<string[]>([]);
  const { dropProps, isDropTarget } = useDrop({
    ref,
    getDropOperation: () => operation,
    async onDrop(event) {
      const texts = await Promise.all(event.items.filter((item) => item.kind === 'text' && item.types.has('text/plain')).map((item) => item.kind === 'text' ? item.getText('text/plain') : ''));
      setDropped((all) => [...all, ...texts]);
    },
  });
  return (
    <div className="grid max-w-80 gap-2">
      <div className="flex gap-2"><Chip label="Apples" /><Chip label="Pears" /></div>
      <div {...dropProps} ref={ref} role="button" tabIndex={0} data-drop-target={isDropTarget || undefined} className="rounded-base border border-dashed border-border p-4 text-fg outline-focus focus-visible:outline-2 data-drop-target:border-primary data-drop-target:bg-primary-soft">
        {dropped.length ? `Dropped: ${dropped.join(', ')}` : `Drop here (accepts as ${operation})`}
      </div>
      <Text tone="muted" size="sm">Drag a chip with a pointer, or focus it, press Enter, Tab to the box and press Enter. With cancel, the box refuses every drop.</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDrop',
  args: { operation: 'copy' as Operation },
  argTypes: { operation: { control: 'inline-radio', options: ['copy', 'move', 'link', 'cancel'] } },
  parameters: {
    docs: {
      description: {
        component: `**useDrop** makes any element a drop target for pointer, keyboard and screen reader drags, from React Aria drag sources and from other apps (files, text). \`onDrop\` receives the items, each read asynchronously (\`getText\`, \`getFile\`); \`getDropOperation\` accepts or refuses a drag by type and operation; \`isDropTarget\` is true while a drag hovers. Pass the element's \`ref\` and spread \`dropProps\`. For a ready-made target use the ABMEX DropZone.

From React Aria through React Aria Components (\`react-aria-components/useDrop\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [useDrop](https://react-aria.adobe.com/useDrop).

\`\`\`tsx
const ref = useRef(null);
const { dropProps, isDropTarget } = useDrop({ ref, async onDrop(e) { /* await item.getText('text/plain') */ } });
<div {...dropProps} ref={ref} role="button" tabIndex={0}>Drop here</div>
\`\`\``,
      },
    },
  },
  render: ({ operation }) => <DropDemo operation={operation} />,
});

export const Default = meta.story({});
