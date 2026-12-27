import preview from '@abmex/storybook/preview';
import { SearchResultCardScore } from '../../contract/__tests__/parts/SearchResultCard';
import { sample } from './fixtures';
import { SearchResultCard } from './SearchResultCard';

// SearchResultCard.Score renders only inside a SearchResultCard: the score; its explanation is the hover title and what assistive technology reads.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard/Score',
  component: SearchResultCardScore,
  args: { children: sample.score, explanation: sample.explanation },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchResultCard density="verbose" className="max-w-96">
      <SearchResultCard.Header>
        <SearchResultCard.Title>{sample.title}</SearchResultCard.Title>
        <SearchResultCard.Score {...args} />
      </SearchResultCard.Header>
    </SearchResultCard>
  ),
});

export const Default = meta.story({});
