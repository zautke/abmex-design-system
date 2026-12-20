import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TreeItem } from '../../contract/__tests__/parts/Tree';
import { Tree } from './Tree';

// Tree.Item renders only inside a Tree; the controls drive the "src" item.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree/TreeItem',
  component: TreeItem,
  args: {
    id: 'src',
    textValue: 'src',
    isDisabled: false,
    onAction: fn(),
    children: (
      <>
        <Tree.ItemContent>
          <Tree.Chevron aria-label="Toggle src">›</Tree.Chevron>
          src
        </Tree.ItemContent>
        <Tree.Item id="index" textValue="index.ts">
          <Tree.ItemContent>index.ts</Tree.ItemContent>
        </Tree.Item>
      </>
    ),
  },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, value: { control: false }, render: { control: false } },
  render: (args) => (
    <Tree aria-label="Files" selectionMode="single" defaultExpandedKeys={['src']} className="max-w-80">
      <Tree.Item {...args} />
      <Tree.Item id="readme" textValue="README.md">
        <Tree.ItemContent>README.md</Tree.ItemContent>
      </Tree.Item>
    </Tree>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
