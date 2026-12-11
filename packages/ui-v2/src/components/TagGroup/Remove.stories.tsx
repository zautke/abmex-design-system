import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { TagGroupRemove } from '../../contract/__tests__/parts/TagGroup';
import { TagGroup } from './TagGroup';

// TagGroup.Remove renders only inside a TagGroup.Tag; the TagGroup's onRemove does the removing.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TagGroup/Remove',
  component: TagGroupRemove,
  args: { children: '×' },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => {
    const [tags, setTags] = useState(['bug', 'docs', 'design']);
    return (
      <TagGroup onRemove={(keys) => setTags((all) => all.filter((t) => !keys.has(t)))}>
        <TagGroup.Label>Labels</TagGroup.Label>
        <TagGroup.List>
          {tags.map((tag) => (
            <TagGroup.Tag key={tag} id={tag} textValue={tag}>
              {tag}
              <TagGroup.Remove {...args} aria-label={`Remove ${tag}`} />
            </TagGroup.Tag>
          ))}
        </TagGroup.List>
      </TagGroup>
    );
  },
});

export const Default = meta.story({});
