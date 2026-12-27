import preview from '@abmex/storybook/preview';
import { Button } from '../../components/Button/Button';
import { GridList } from '../../components/GridList/GridList';
import { Text } from '../../components/Text/Text';
import { useListData } from '../useListData';
import { useDragAndDrop } from './index';

const tasks = ['Write the brief', 'Review the tokens', 'Port the hooks', 'Record the release'].map((name) => ({ id: name.toLowerCase().replaceAll(' ', '-'), name }));

/** Calls useDragAndDrop to make an ABMEX GridList reorderable; useListData holds the order. */
function DragAndDropDemo({ selectionMode }: { selectionMode: 'none' | 'single' | 'multiple' }) {
  const list = useListData({ initialItems: tasks });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': list.getItem(key)?.name ?? '' })),
    onReorder: (event) => (event.target.dropPosition === 'before' ? list.moveBefore(event.target.key, event.keys) : list.moveAfter(event.target.key, event.keys)),
  });
  return (
    <div className="grid max-w-80 gap-2">
      <GridList aria-label="Tasks, in order" items={list.items} selectionMode={selectionMode} dragAndDropHooks={dragAndDropHooks} className="rounded-base border border-border">
        {(task) => (
          <GridList.Item id={task.id} textValue={task.name}>
            <Button slot="drag" size="sm" variant="ghost" aria-label={`Move ${task.name}`}>≡</Button>
            <span className="flex-1">{task.name}</span>
          </GridList.Item>
        )}
      </GridList>
      <Text tone="muted" size="sm">Order: {list.items.map((task) => task.name).join(' → ')}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDragAndDrop',
  args: { selectionMode: 'multiple' as 'none' | 'single' | 'multiple' },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component: `**useDragAndDrop** returns \`dragAndDropHooks\` for a React Aria collection (GridList, ListBox, Table, Tree). Give it \`getItems\` to make items draggable, and any of \`onReorder\`, \`onInsert\`, \`onRootDrop\`, \`onItemDrop\` or \`onMove\` to accept drops; pointer, keyboard (the item's \`slot="drag"\` button, then Enter) and screen readers all work. Keep the items in \`useListData\` or \`useTreeData\` so a drop is one call.

From React Aria Components (\`react-aria-components/useDragAndDrop\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [Drag and drop, useDragAndDrop](https://react-aria.adobe.com/dnd#usedraganddrop).

\`\`\`tsx
const { dragAndDropHooks } = useDragAndDrop({
  getItems: (keys) => [...keys].map((key) => ({ 'text/plain': list.getItem(key).name })),
  onReorder: (e) => e.target.dropPosition === 'before' ? list.moveBefore(e.target.key, e.keys) : list.moveAfter(e.target.key, e.keys),
});
<GridList items={list.items} dragAndDropHooks={dragAndDropHooks}>…</GridList>
\`\`\``,
      },
    },
  },
  render: ({ selectionMode }) => <DragAndDropDemo selectionMode={selectionMode} />,
});

export const Default = meta.story({});
