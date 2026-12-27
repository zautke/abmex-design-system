import preview from '@abmex/storybook/preview';
import { TagGroupErrorMessage } from '../../contract/__tests__/parts/TagGroup';
import { TagGroup } from './TagGroup';

// TagGroup.ErrorMessage renders only inside a TagGroup, which links it to the list.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TagGroup/ErrorMessage',
  component: TagGroupErrorMessage,
  args: { children: 'Pick at most two labels.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TagGroup>
      <TagGroup.Label>Labels</TagGroup.Label>
      <TagGroup.List>
        <TagGroup.Tag id="bug">bug</TagGroup.Tag>
        <TagGroup.Tag id="docs">docs</TagGroup.Tag>
        <TagGroup.Tag id="design">design</TagGroup.Tag>
      </TagGroup.List>
      <TagGroup.ErrorMessage {...args} />
    </TagGroup>
  ),
});

export const Default = meta.story({});
