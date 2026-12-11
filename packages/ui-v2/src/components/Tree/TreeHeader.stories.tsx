import preview from '@abmex/storybook/preview';
import { TreeHeader } from '../../contract/__tests__/parts/Tree';
import { Tree } from './Tree';

// Tree.Header renders only inside a Tree.Section; the controls drive the first header.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree/TreeHeader',
  component: TreeHeader,
  args: { children: 'Pinned' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Tree aria-label="Files" className="max-w-80">
      <Tree.Section id="pinned">
        <Tree.Header {...args} />
        <Tree.Item id="readme" textValue="README.md"><Tree.ItemContent>README.md</Tree.ItemContent></Tree.Item>
      </Tree.Section>
    </Tree>
  ),
});

export const Default = meta.story({});
