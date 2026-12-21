// Story fixtures: a sample result and a headline builder standing in for a
// consumer's search API (Postgres ts_headline marks matches with <b>…</b>).
import { SearchResultCard, type SearchResultCardDensity } from './SearchResultCard';
import { HighlightedText } from '../HighlightedText/HighlightedText';

export interface SampleResult {
  title: string;
  headline: string;
  author: string;
  when: string;
  kind: string;
  score: string;
  explanation: string;
}

export const sample: SampleResult = {
  title: 'Postgres index tuning',
  headline: 'Raise <b>ef_search</b> for recall; a partial <b>HNSW</b> index per embedding space keeps each scan small, and the planner picks it when the filter matches.',
  author: 'Assistant',
  when: '2026-12-20 14:05',
  kind: 'Text',
  score: '0.81',
  explanation: 'Cosine similarity 0.812',
};

/** `text` with every case-insensitive occurrence of `query` wrapped in `<b>…</b>`, as ts_headline returns it. */
export function headline(text: string, query: string): string {
  const q = query.trim().toLowerCase();
  if (!q) return text;
  let out = '';
  let at = 0;
  for (let hit = text.toLowerCase().indexOf(q); hit >= 0; hit = text.toLowerCase().indexOf(q, at)) {
    out += `${text.slice(at, hit)}<b>${text.slice(hit, hit + q.length)}</b>`;
    at = hit + q.length;
  }
  return out + text.slice(at);
}

/** The donor's card: marker, title and score on one line, the highlighted snippet, and in verbose a meta list. */
export function SampleCard({ result = sample, density, highlighted, markerClass = 'bg-primary' }: { result?: SampleResult; density?: SearchResultCardDensity; highlighted?: boolean; markerClass?: string }) {
  return (
    <SearchResultCard density={density} highlighted={highlighted}>
      <SearchResultCard.Header>
        <SearchResultCard.Marker className={markerClass} />
        <SearchResultCard.Title>{result.title}</SearchResultCard.Title>
        {density !== 'verbose' ? <SearchResultCard.Score explanation={result.explanation}>{result.score}</SearchResultCard.Score> : null}
      </SearchResultCard.Header>
      <SearchResultCard.Snippet>
        <HighlightedText value={result.headline} />
      </SearchResultCard.Snippet>
      {density === 'verbose' ? (
        <SearchResultCard.Meta>
          <SearchResultCard.MetaItem term="Author">{result.author}</SearchResultCard.MetaItem>
          <SearchResultCard.MetaItem term="When">{result.when}</SearchResultCard.MetaItem>
          <SearchResultCard.MetaItem term="Type">{result.kind}</SearchResultCard.MetaItem>
          <SearchResultCard.MetaItem term="Score">
            <SearchResultCard.Score explanation={result.explanation}>{result.score}</SearchResultCard.Score>
          </SearchResultCard.MetaItem>
        </SearchResultCard.Meta>
      ) : null}
    </SearchResultCard>
  );
}
