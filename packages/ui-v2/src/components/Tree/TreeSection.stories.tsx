import preview from '@abmex/storybook/preview';
import { TreeSection } from '../../contract/__tests__/parts/Tree';
import { Tree } from './Tree';

// Tree.Section renders only inside a Tree; the controls drive the first section.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree/TreeSection',
  component: TreeSection,
  args: { id: 'pinned', 'aria-label': 'Pinned' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false }, value: { control: false } },
  render: (args) => (
    <Tree aria-label="Files" className="max-w-80">
      <Tree.Section {...args}>
        <Tree.Header>Pinned</Tree.Header>
        <Tree.Item id="readme" textValue="README.md"><Tree.ItemContent>README.md</Tree.ItemContent></Tree.Item>
      </Tree.Section>
      <Tree.Section id="recent">
        <Tree.Header>Recent</Tree.Header>
        <Tree.Item id="index" textValue="index.ts"><Tree.ItemContent>index.ts</Tree.ItemContent></Tree.Item>
      </Tree.Section>
    </Tree>
  ),
});

export const Default = meta.story({});
