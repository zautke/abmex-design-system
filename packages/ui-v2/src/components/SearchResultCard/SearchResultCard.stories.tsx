import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { HighlightedText } from '../HighlightedText/HighlightedText';
import { ListBox } from '../ListBox/ListBox';
import { useFakeSearch, type Hit } from '../SearchComboBox/fixtures';
import { SearchComboBox } from '../SearchComboBox/SearchComboBox';
import { SearchField } from '../SearchField/SearchField';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ToggleButtonGroup } from '../ToggleButtonGroup/ToggleButtonGroup';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';
import { headline, sample, SampleCard } from './fixtures';
import { SearchResultCard, type SearchResultCardDensity } from './SearchResultCard';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchResultCard',
  component: SearchResultCard,
  args: { density: 'compact', highlighted: false, unstyled: false },
  argTypes: {
    density: { control: 'inline-radio', options: ['compact', 'verbose'] },
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <div className="max-w-96">
      <SearchResultCard {...args}>
        <SearchResultCard.Header>
          <SearchResultCard.Marker className="bg-primary" />
          <SearchResultCard.Title>{sample.title}</SearchResultCard.Title>
          <SearchResultCard.Score explanation={sample.explanation}>{sample.score}</SearchResultCard.Score>
        </SearchResultCard.Header>
        <SearchResultCard.Snippet>
          <HighlightedText value={sample.headline} />
        </SearchResultCard.Snippet>
        <SearchResultCard.Meta>
          <SearchResultCard.MetaItem term="Author">{sample.author}</SearchResultCard.MetaItem>
          <SearchResultCard.MetaItem term="When">{sample.when}</SearchResultCard.MetaItem>
        </SearchResultCard.Meta>
      </SearchResultCard>
    </div>
  ),
});

/** Compact: one header line and a snippet clamped to two lines. */
export const Default = meta.story({});
/** Verbose: boxed, the snippet unclamped. */
export const Verbose = meta.story({ args: { density: 'verbose' } });
/** The focused result, as a ListBox.Item's `isFocused` passes it in. */
export const Highlighted = meta.story({ args: { highlighted: true } });
/** No ABMEX classes on the root or its parts. */
export const Unstyled = meta.story({ args: { unstyled: true } });

const MODES = [
  { id: 'hybrid', label: 'Hybrid', hint: 'Keyword and meaning, fused by rank' },
  { id: 'fulltext', label: 'Full text', hint: 'Exact keywords' },
  { id: 'semantic', label: 'Semantic', hint: 'Meaning, by vector similarity' },
];

// The donor's composition (chatgpt-index SearchBox): a mode row on ToggleButtonGroup above
// a SearchComboBox whose inline result list renders each ListBox.Item as a SearchResultCard,
// with the ts_headline snippet in a HighlightedText. A card holds no control, so it can be
// an option's content; the option's isFocused becomes the card's highlighted.
function SearchPanel({ onAction, initialDensity = 'compact' }: { onAction?: (key: unknown) => void; initialDensity?: SearchResultCardDensity }) {
  const [mode, setMode] = useState('hybrid');
  const [density, setDensity] = useState<SearchResultCardDensity>(initialDensity);
  const [query, setQuery] = useState('search');
  const { items, loading } = useFakeSearch(query);
  return (
    <div className="flex max-w-96 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <ToggleButtonGroup aria-label="Search mode" selectionMode="single" disallowEmptySelection selectedKeys={[mode]} onSelectionChange={(keys) => setMode(String([...keys][0]))}>
          {MODES.map((m) => (
            <TooltipTrigger key={m.id} delay={300}>
              <ToggleButton id={m.id} size="sm">{m.label}</ToggleButton>
              <Tooltip>{m.hint}</Tooltip>
            </TooltipTrigger>
          ))}
        </ToggleButtonGroup>
        <ToggleButtonGroup aria-label="Density" selectionMode="single" disallowEmptySelection selectedKeys={[density]} onSelectionChange={(keys) => setDensity([...keys][0] as SearchResultCardDensity)}>
          <ToggleButton id="compact" size="sm">Compact</ToggleButton>
          <ToggleButton id="verbose" size="sm">Verbose</ToggleButton>
        </ToggleButtonGroup>
      </div>
      <SearchComboBox<Hit> defaultInputValue="search" debounce={200} disableAutoFocusFirst loading={loading} onQueryChange={setQuery} className="h-96">
        <SearchComboBox.Field aria-label="Search conversations">
          <SearchField.Input placeholder="Try “search” or “docker”" />
        </SearchComboBox.Field>
        <SearchComboBox.Status>{!query ? 'Type to search' : loading ? 'Searching…' : `${items.length} ${items.length === 1 ? 'result' : 'results'} · ${mode}`}</SearchComboBox.Status>
        <SearchComboBox.List aria-label="Search results" items={query ? items : []} onAction={onAction} renderEmptyState={query && !loading ? () => `No matches for “${query}”` : undefined}>
          {(item) => (
            <ListBox.Item id={item.id} textValue={item.title}>
              {({ isFocused }) => (
                <SearchResultCard density={density} highlighted={isFocused}>
                  <SearchResultCard.Header>
                    <SearchResultCard.Marker className="bg-primary" />
                    <SearchResultCard.Title>{item.title}</SearchResultCard.Title>
                    <SearchResultCard.Score explanation={`Keyword rank 0.${item.id.slice(1)}4`}>{`0.${item.id.slice(1)}`}</SearchResultCard.Score>
                  </SearchResultCard.Header>
                  <SearchResultCard.Snippet>
                    <HighlightedText value={headline(item.snippet, query)} />
                  </SearchResultCard.Snippet>
                </SearchResultCard>
              )}
            </ListBox.Item>
          )}
        </SearchComboBox.List>
      </SearchComboBox>
    </div>
  );
}

/** The donor's composition: a search-mode row, then SearchComboBox with a SearchResultCard per ListBox.Item and the matches marked by HighlightedText. */
export const InSearchComboBox = meta.story({
  args: { density: 'compact' },
  parameters: { longSnippet: 'a whole search panel: mode row, combobox and result cards' },
  render: ({ density = 'compact' }) => <SearchPanel key={density} initialDensity={density} onAction={fn()} />,
});

/** A materially different composition: a static results page of verbose cards, each marker coloured by its source with a token. */
export const ResultsPage = meta.story({
  args: { density: 'verbose' },
  render: ({ density = 'verbose' }) => (
    <ol className="m-0 flex max-w-xl list-none flex-col p-0" aria-label="Results">
      {[
        { marker: 'bg-primary', result: sample },
        { marker: 'bg-success', result: { ...sample, title: 'Embedding backfill', headline: 'Sort by length so <b>batches</b> pad less; resume is safe because inserts skip existing chunks.', author: 'User', score: '0.74', explanation: 'Cosine similarity 0.741' } },
        { marker: 'bg-warning', result: { ...sample, title: 'Docker on a remote host', headline: 'Use an ssh context, never a local engine.', author: 'Tool', score: '0.52', explanation: 'Cosine similarity 0.523' } },
      ].map(({ marker, result }) => (
        <li key={result.title}>
          <SampleCard result={result} density={density} markerClass={marker} />
        </li>
      ))}
    </ol>
  ),
});
