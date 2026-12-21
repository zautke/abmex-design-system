import preview from '@abmex/storybook/preview';
import { SearchResultCardMarker } from '../../contract/__tests__/parts/SearchResultCard';
import { sample } from './fixtures';
import { SearchResultCard } from './SearchResultCard';

// SearchResultCard.Marker renders only inside a SearchResultCard: a decorative dot; colour it with tone, a bg-* class or style.backgroundColor.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard/Marker',
  component: SearchResultCardMarker,
  args: { tone: 'neutral' },
  argTypes: { tone: { control: 'inline-radio', options: ['success', 'warning', 'danger', 'neutral'] }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchResultCard density="verbose" className="max-w-96">
      <SearchResultCard.Header>
        <SearchResultCard.Marker {...args} />
        <SearchResultCard.Title>{sample.title}</SearchResultCard.Title>
      </SearchResultCard.Header>
    </SearchResultCard>
  ),
});

export const Default = meta.story({});
