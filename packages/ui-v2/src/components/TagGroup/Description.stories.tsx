import preview from '@abmex/storybook/preview';
import { TagGroupDescription } from '../../contract/__tests__/parts/TagGroup';
import { TagGroup } from './TagGroup';

// TagGroup.Description renders only inside a TagGroup, which links it to the list.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TagGroup/Description',
  component: TagGroupDescription,
  args: { children: 'Labels help triage issues.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TagGroup>
      <TagGroup.Label>Labels</TagGroup.Label>
      <TagGroup.List>
        <TagGroup.Tag id="bug">bug</TagGroup.Tag>
        <TagGroup.Tag id="docs">docs</TagGroup.Tag>
      </TagGroup.List>
      <TagGroup.Description {...args} />
    </TagGroup>
  ),
});

export const Default = meta.story({});
