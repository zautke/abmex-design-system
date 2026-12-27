import preview from '@abmex/storybook/preview';
import { TagGroupLabel } from '../../contract/__tests__/parts/TagGroup';
import { TagGroup } from './TagGroup';

// TagGroup.Label renders only inside a TagGroup, which links it to the list.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TagGroup/Label',
  component: TagGroupLabel,
  args: { children: 'Labels' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TagGroup>
      <TagGroup.Label {...args} />
      <TagGroup.List>
        <TagGroup.Tag id="bug">bug</TagGroup.Tag>
        <TagGroup.Tag id="docs">docs</TagGroup.Tag>
      </TagGroup.List>
    </TagGroup>
  ),
});

export const Default = meta.story({});
