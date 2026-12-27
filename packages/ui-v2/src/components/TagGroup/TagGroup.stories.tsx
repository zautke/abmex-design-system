import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { TagGroup } from './TagGroup';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/TagGroup',
  component: TagGroup,
  args: { selectionMode: 'none', unstyled: false },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, selectedKeys: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => {
    const [tags, setTags] = useState(['bug', 'docs', 'design', 'good first issue']);
    return (
      <TagGroup {...args} onRemove={(keys) => setTags((all) => all.filter((t) => !keys.has(t)))}>
        <TagGroup.Label>Labels</TagGroup.Label>
        <TagGroup.List items={tags.map((t) => ({ id: t }))}>
          {(tag) => (
            <TagGroup.Tag id={tag.id} textValue={tag.id}>
              {tag.id}
              <TagGroup.Remove aria-label={`Remove ${tag.id}`}>×</TagGroup.Remove>
            </TagGroup.Tag>
          )}
        </TagGroup.List>
        <TagGroup.Description>Press Delete or the × to remove a label.</TagGroup.Description>
      </TagGroup>
    );
  },
});

export const Default = meta.story({});
export const Selectable = meta.story({ args: { selectionMode: 'multiple' } });
