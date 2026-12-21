import preview from '@abmex/storybook/preview';
import { SearchResultCardMeta } from '../../contract/__tests__/parts/SearchResultCard';
import { sample } from './fixtures';
import { SearchResultCard } from './SearchResultCard';

// SearchResultCard.Meta renders only inside a SearchResultCard: a definition list of MetaItems.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard/Meta',
  component: SearchResultCardMeta,
  args: { },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchResultCard density="verbose" className="max-w-96">
      <SearchResultCard.Meta {...args}>
        <SearchResultCard.MetaItem term="Author">{sample.author}</SearchResultCard.MetaItem>
        <SearchResultCard.MetaItem term="When">{sample.when}</SearchResultCard.MetaItem>
      </SearchResultCard.Meta>
    </SearchResultCard>
  ),
});

export const Default = meta.story({});
