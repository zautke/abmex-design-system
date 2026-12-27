import preview from '@abmex/storybook/preview';
import { DropIndicator } from '../../contract/__tests__/parts/Tree';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useTreeData } from '../../hooks/useTreeData';
import { Button } from '../Button/Button';
import { Tree, type TreeDropIndicatorProps } from './Tree';

const files = ['README.md', 'package.json', 'tsconfig.json', 'vite.config.ts'].map((name) => ({ id: name, name }));

/** A reorderable Tree: drag an item (or press its drag button, then Enter) and the indicator shows where it will land. */
function Reorderable(props: Partial<TreeDropIndicatorProps>) {
  const list = useTreeData({ initialItems: files });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: (event) => (event.target.dropPosition === 'before' ? list.moveBefore(event.target.key, event.keys) : list.moveAfter(event.target.key, event.keys)),
    renderDropIndicator: (target) => <Tree.DropIndicator {...props} target={target} />,
  });
  return (
    <Tree aria-label="Files, in order" items={list.items} selectionMode="multiple" dragAndDropHooks={dragAndDropHooks} className="max-w-80">
      {(node) => (
        <Tree.Item id={node.key} textValue={node.value.name}>
          <Tree.ItemContent>
            <Button slot="drag" size="sm" variant="ghost" aria-label={`Move ${node.value.name}`}>≡</Button>
            {node.value.name}
          </Tree.ItemContent>
        </Tree.Item>
      )}
    </Tree>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree/DropIndicator',
  component: DropIndicator,
  // `target` (required) comes from renderDropIndicator; the render passes it.
  args: { target: undefined, className: '' },
  argTypes: { target: { control: false }, className: { control: 'text' }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => <Reorderable {...args} />,
});

export const Default = meta.story({});
