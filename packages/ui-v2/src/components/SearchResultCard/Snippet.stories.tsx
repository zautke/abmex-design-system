import preview from '@abmex/storybook/preview';
import { SearchResultCardSnippet } from '../../contract/__tests__/parts/SearchResultCard';
import { HighlightedText } from '../HighlightedText/HighlightedText';
import { sample } from './fixtures';
import { SearchResultCard } from './SearchResultCard';

// SearchResultCard.Snippet renders only inside a SearchResultCard: the excerpt, here a HighlightedText; clamped in compact.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard/Snippet',
  component: SearchResultCardSnippet,
  args: { },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchResultCard density="verbose" className="max-w-96">
      <SearchResultCard.Snippet {...args}>
        <HighlightedText value={sample.headline} />
      </SearchResultCard.Snippet>
    </SearchResultCard>
  ),
});

export const Default = meta.story({});
