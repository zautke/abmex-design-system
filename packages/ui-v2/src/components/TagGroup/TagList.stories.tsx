import preview from '@abmex/storybook/preview';
import { TagGroupList } from '../../contract/__tests__/parts/TagGroup';
import { TagGroup } from './TagGroup';

// TagGroup.List renders only inside a TagGroup.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TagGroup/TagList',
  component: TagGroupList,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false }, renderEmptyState: { control: false } },
  render: (args) => (
    <TagGroup>
      <TagGroup.Label>Labels</TagGroup.Label>
      <TagGroup.List {...args}>
        <TagGroup.Tag id="bug">bug</TagGroup.Tag>
        <TagGroup.Tag id="docs">docs</TagGroup.Tag>
        <TagGroup.Tag id="design">design</TagGroup.Tag>
      </TagGroup.List>
    </TagGroup>
  ),
});

export const Default = meta.story({});
/** No tags: the list shows its empty state. */
export const Empty = meta.story({
  render: (args) => (
    <TagGroup>
      <TagGroup.Label>Labels</TagGroup.Label>
      <TagGroup.List {...args} renderEmptyState={() => 'No labels.'}>{[]}</TagGroup.List>
    </TagGroup>
  ),
});
