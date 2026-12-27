import preview from '@abmex/storybook/preview';
import { SearchResultCardMetaItem } from '../../contract/__tests__/parts/SearchResultCard';
import { sample } from './fixtures';
import { SearchResultCard } from './SearchResultCard';

// SearchResultCard.MetaItem renders only inside a SearchResultCard: a term and its description.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard/MetaItem',
  component: SearchResultCardMetaItem,
  args: { term: 'Author', children: sample.author },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: 'text' }, term: { control: 'text' } },
  render: (args) => (
    <SearchResultCard density="verbose" className="max-w-96">
      <SearchResultCard.Meta>
        <SearchResultCard.MetaItem {...args} />
      </SearchResultCard.Meta>
    </SearchResultCard>
  ),
});

export const Default = meta.story({});
