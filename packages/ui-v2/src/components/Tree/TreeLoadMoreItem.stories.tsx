import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TreeLoadMoreItem } from '../../contract/__tests__/parts/Tree';
import { Tree } from './Tree';

// Tree.LoadMoreItem sits after the items of a Tree; isLoading shows its children.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree/TreeLoadMoreItem',
  component: TreeLoadMoreItem,
  args: { isLoading: true, children: 'Loading more…', onLoadMore: fn() },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Tree aria-label="Files" className="max-w-80">
      <Tree.Item id="readme" textValue="README.md"><Tree.ItemContent>README.md</Tree.ItemContent></Tree.Item>
      <Tree.Item id="index" textValue="index.ts"><Tree.ItemContent>index.ts</Tree.ItemContent></Tree.Item>
      <Tree.LoadMoreItem {...args} />
    </Tree>
  ),
});

export const Loading = meta.story({});
export const Idle = meta.story({ args: { isLoading: false } });
