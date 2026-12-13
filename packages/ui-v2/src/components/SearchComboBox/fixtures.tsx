// Story fixtures: a local corpus searched with a delay, standing in for a
// consumer's server search. The component itself never loads anything.
import { useEffect, useState } from 'react';

export interface Hit {
  id: string;
  title: string;
  snippet: string;
}

export const corpus: Hit[] = [
  { id: 'c1', title: 'Postgres index tuning', snippet: 'HNSW ef_search and partial indexes for embeddings' },
  { id: 'c2', title: 'React Aria autocomplete', snippet: 'Virtual focus keeps the caret in the field' },
  { id: 'c3', title: 'Docker on a remote host', snippet: 'Use an ssh context, never a local engine' },
  { id: 'c4', title: 'Tailwind tokens', snippet: 'Semantic utilities instead of palette classes' },
  { id: 'c5', title: 'Debouncing search input', snippet: 'Wait for the value to settle before querying' },
  { id: 'c6', title: 'Embedding backfill', snippet: 'Sort by length so batches pad less' },
];

/** Matches `query` against the corpus after `delay` ms; `loading` is true in between. */
const match = (query: string) => (query ? corpus.filter((h) => `${h.title} ${h.snippet}`.toLowerCase().includes(query.toLowerCase())) : []);

/** Matches `query` against the corpus after `delay` ms; `loading` is true in between. The first query resolves at once, so server and client render alike. */
export function useFakeSearch(query: string, delay = 300) {
  const [state, setState] = useState(() => ({ query, items: match(query), loading: false }));
  useEffect(() => {
    if (query === state.query) {
      // Back to the resolved query while another search was pending: its timer is gone, so clear loading here.
      setState((s) => (s.loading ? { ...s, loading: false } : s));
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    const timer = setTimeout(() => setState({ query, items: match(query), loading: false }), delay);
    return () => clearTimeout(timer);
  }, [query, delay, state.query]);
  return state;
}
