import preview from '@abmex/storybook/preview';
import { TreeItemContent } from '../../contract/__tests__/parts/Tree';
import { Tree } from './Tree';

// Tree.ItemContent renders only inside a Tree.Item; the controls drive the README row.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree/TreeItemContent',
  component: TreeItemContent,
  args: { children: 'README.md' },
  render: (args) => (
    <Tree aria-label="Files" defaultExpandedKeys={['src']} className="max-w-80">
      <Tree.Item id="src" textValue="src">
        <Tree.ItemContent>
          <Tree.Chevron aria-label="Toggle src">›</Tree.Chevron>
          src
        </Tree.ItemContent>
        <Tree.Item id="index" textValue="index.ts">
          <Tree.ItemContent>index.ts</Tree.ItemContent>
        </Tree.Item>
      </Tree.Item>
      <Tree.Item id="readme" textValue="README.md">
        <Tree.ItemContent {...args} />
      </Tree.Item>
    </Tree>
  ),
});

export const Default = meta.story({});
