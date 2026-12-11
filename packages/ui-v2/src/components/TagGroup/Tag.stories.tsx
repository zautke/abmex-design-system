import preview from '@abmex/storybook/preview';
import { TagGroupTag } from '../../contract/__tests__/parts/TagGroup';
import { TagGroup } from './TagGroup';

// TagGroup.Tag renders only inside TagGroup.List; the controls drive the first tag.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TagGroup/Tag',
  component: TagGroupTag,
  args: { id: 'bug', children: 'bug', textValue: 'bug', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <TagGroup selectionMode="single">
      <TagGroup.Label>Labels</TagGroup.Label>
      <TagGroup.List>
        <TagGroup.Tag {...args} />
        <TagGroup.Tag id="docs">docs</TagGroup.Tag>
      </TagGroup.List>
    </TagGroup>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
