import preview from '@abmex/storybook/preview';
import type { ReactNode } from 'react';
import { fn } from 'storybook/test';
import { Tree } from './Tree';

const Row = ({ id, title, children }: { id: string; title: string; children?: ReactNode }) => (
  <Tree.Item id={id} textValue={title}>
    <Tree.ItemContent>
      {({ hasChildItems }) => (<>{hasChildItems ? <Tree.Chevron aria-label={`Toggle ${title}`}>›</Tree.Chevron> : <span className="inline-block w-6" />}{title}</>)}
    </Tree.ItemContent>
    {children}
  </Tree.Item>
);

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tree',
  component: Tree,
  args: { 'aria-label': 'Files', selectionMode: 'single', unstyled: false, onSelectionChange: fn(), onExpandedChange: fn() },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, expandedKeys: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Tree {...args} defaultExpandedKeys={['src']} className="max-w-80">
      <Row id="src" title="src">
        <Row id="components" title="components">
          <Row id="button" title="Button.tsx" />
          <Row id="tree" title="Tree.tsx" />
        </Row>
        <Row id="index" title="index.ts" />
      </Row>
      <Row id="readme" title="README.md" />
    </Tree>
  ),
});

export const Default = meta.story({});
