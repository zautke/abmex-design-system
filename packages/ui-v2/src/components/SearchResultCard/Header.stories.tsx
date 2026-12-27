import preview from '@abmex/storybook/preview';
import { SearchResultCardHeader } from '../../contract/__tests__/parts/SearchResultCard';
import { sample } from './fixtures';
import { SearchResultCard } from './SearchResultCard';

// SearchResultCard.Header renders only inside a SearchResultCard: the header line: a row with the Marker, Title and Score.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard/Header',
  component: SearchResultCardHeader,
  args: { },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchResultCard density="verbose" className="max-w-96">
      <SearchResultCard.Header {...args}>
        <SearchResultCard.Marker className="bg-primary" />
        <SearchResultCard.Title>{sample.title}</SearchResultCard.Title>
        <SearchResultCard.Score explanation={sample.explanation}>{sample.score}</SearchResultCard.Score>
      </SearchResultCard.Header>
    </SearchResultCard>
  ),
});

export const Default = meta.story({});
