import preview from '@abmex/storybook/preview';
import { SearchResultCardTitle } from '../../contract/__tests__/parts/SearchResultCard';
import { sample } from './fixtures';
import { SearchResultCard } from './SearchResultCard';

// SearchResultCard.Title renders only inside a SearchResultCard: the result title.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard/Title',
  component: SearchResultCardTitle,
  args: { children: sample.title },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchResultCard density="verbose" className="max-w-96">
      <SearchResultCard.Header>
        <SearchResultCard.Title {...args} />
      </SearchResultCard.Header>
    </SearchResultCard>
  ),
});

export const Default = meta.story({});
