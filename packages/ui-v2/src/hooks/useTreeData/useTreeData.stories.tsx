import preview from '@abmex/storybook/preview';
import { useRef } from 'react';
import { Button } from '../../components/Button/Button';
import { Collection } from '../../components/Collection';
import { Text } from '../../components/Text/Text';
import { Tree } from '../../components/Tree/Tree';
import { useTreeData, type TreeData } from './index';

interface File { id: string; name: string; children?: File[] }
type Node = TreeData<File>['items'][number];

const files: File[] = [
  { id: 'src', name: 'src', children: [{ id: 'button', name: 'Button.tsx' }, { id: 'tree', name: 'Tree.tsx' }] },
  { id: 'docs', name: 'docs', children: [{ id: 'readme', name: 'README.md' }] },
  { id: 'package', name: 'package.json' },
];

function renderNode(node: Node) {
  return (
    <Tree.Item id={node.key} textValue={node.value.name}>
      <Tree.ItemContent>
        {({ hasChildItems }) => (<>{hasChildItems ? <Tree.Chevron aria-label={`Toggle ${node.value.name}`}>›</Tree.Chevron> : <span className="inline-block w-6" />}{node.value.name}</>)}
      </Tree.ItemContent>
      <Collection items={node.children ?? []}>{renderNode}</Collection>
    </Tree.Item>
  );
}

/** Calls useTreeData and renders the tree it manages in an ABMEX Tree. */
function TreeDataDemo({ selectionMode }: { selectionMode: 'single' | 'multiple' }) {
  const added = useRef(0);
  const tree = useTreeData<File>({ initialItems: files, getKey: (file) => file.id, getChildren: (file) => file.children ?? [] });
  const selected = [...tree.selectedKeys];
  return (
    <div className="grid max-w-80 gap-2">
      <Tree aria-label="Files" items={tree.items} selectionMode={selectionMode} selectedKeys={tree.selectedKeys} onSelectionChange={(keys) => tree.setSelectedKeys(keys === 'all' ? new Set() : keys)} defaultExpandedKeys={['src']} className="rounded-base border border-border">
        {renderNode}
      </Tree>
      <div className="flex flex-wrap gap-1">
        <Button size="sm" onPress={() => { added.current += 1; tree.append(selected[0] ?? null, { id: `new-${added.current}`, name: `new-${added.current}.ts` }); }}>Add file{selected.length ? ' inside selection' : ''}</Button>
        <Button size="sm" variant="outline" isDisabled={!selected.length} onPress={() => tree.removeSelectedItems()}>Remove selected</Button>
      </div>
      <Text tone="muted" size="sm">{tree.items.length} top-level items, {selected.length} selected</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTreeData',
  args: { selectionMode: 'single' as 'single' | 'multiple' },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component: `**useTreeData** keeps hierarchical items and their selection in state and returns operations that work on any level (\`append\`, \`prepend\`, \`insert\`, \`remove\`, \`removeSelectedItems\`, \`move\`, \`update\`, \`getItem\`). Each node carries \`key\`, \`value\` and \`children\`; render it in a Tree with a nested \`Collection\`.

From React Stately through React Aria Components (\`react-aria-components/useTreeData\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [useTreeData](https://react-aria.adobe.com/useTreeData).

\`\`\`tsx
const tree = useTreeData({ initialItems, getKey: (file) => file.id, getChildren: (file) => file.children ?? [] });
<Tree items={tree.items}>{function renderNode(node) { /* Tree.Item with <Collection items={node.children}>{renderNode}</Collection> */ }}</Tree>
\`\`\``,
      },
    },
  },
  render: ({ selectionMode }) => <TreeDataDemo selectionMode={selectionMode} />,
});

export const Default = meta.story({});
