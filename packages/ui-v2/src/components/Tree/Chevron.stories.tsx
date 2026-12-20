import preview from '@abmex/storybook/preview';
import { TreeChevron } from '../../contract/__tests__/parts/Tree';
import { Tree } from './Tree';

// Tree.Chevron renders only inside the Tree.ItemContent of an item with children.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree/Chevron',
  component: TreeChevron,
  args: { 'aria-label': 'Toggle src', children: '›', variant: 'ghost', size: 'sm' },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Tree aria-label="Files" defaultExpandedKeys={['src']} className="max-w-80">
      <Tree.Item id="src" textValue="src">
        <Tree.ItemContent>
          <Tree.Chevron {...args} />
          src
        </Tree.ItemContent>
        <Tree.Item id="index" textValue="index.ts">
          <Tree.ItemContent>index.ts</Tree.ItemContent>
        </Tree.Item>
      </Tree.Item>
    </Tree>
  ),
});

export const Default = meta.story({});
