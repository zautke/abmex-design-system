// Shared by the tests and the stories: canned hits and clients that answer by hand.
import type { CEVSearchClient, CEVSearchHit, CEVSearchRequest, CEVSearchResponse } from '../../hooks/useCEVSearch';

export const HITS: CEVSearchHit[] = [
  { id: 'm1', title: 'Sodium citrate ratios', titleMarked: '<mark>Sodium citrate</mark> ratios', snippet: { text: 'Use 2% sodium citrate by weight of cheese.', marked: 'Use 2% <mark>sodium citrate</mark> by weight of cheese.' }, score: 2 / 61, scoreKind: 'rrf', scoreMax: 2 / 61, ranks: { keyword: 1, semantic: 1 } },
  { id: 'm2', title: 'Emulsifying salts', snippet: { text: 'Citrates and phosphates keep the fat from separating.' }, score: 1 / 61, scoreKind: 'rrf', scoreMax: 2 / 61, ranks: { keyword: null, semantic: 1 } },
  { id: 'm3', title: 'Mac and cheese sauce', snippet: { text: 'A smooth sauce with sodium citrate instead of a roux.', marked: 'A smooth sauce with <mark>sodium citrate</mark> instead of a roux.' }, score: 1 / 63, scoreKind: 'rrf', scoreMax: 2 / 61, ranks: { keyword: 3, semantic: null } },
];

export const respond = (request: CEVSearchRequest, extra: Partial<CEVSearchResponse> = {}): CEVSearchResponse => ({
  hits: HITS,
  requestedMode: request.mode,
  mode: request.mode,
  tookMs: 12,
  ...extra,
});

/** Answers every request at once with the canned hits, or with what `answer` returns. */
export function fakeClient(answer: (request: CEVSearchRequest) => Partial<CEVSearchResponse> | Error = () => ({})): CEVSearchClient & { requests: CEVSearchRequest[] } {
  const requests: CEVSearchRequest[] = [];
  return {
    requests,
    async search(request) {
      requests.push(request);
      const result = answer(request);
      if (result instanceof Error) throw result;
      return respond(request, result);
    },
  };
}

export const formatScore = (hit: CEVSearchHit) => ({ text: `${Math.round((hit.score / (hit.scoreMax ?? 1)) * 100)}%`, explanation: `Rank fusion score ${hit.score.toPrecision(3)}` });

const THREADS = ['Cheese sauce', 'Fondue for eight', 'Melting points', 'Processed cheese at home'];
/** An archive of 48 messages in four conversations; answers like a backend: `limit`, `filters.role`, `hasMore`, `total`. */
export const archiveClient = (): CEVSearchClient & { requests: CEVSearchRequest[] } =>
  fakeClient((request) => {
    const role = (request.filters as { role?: string } | undefined)?.role;
    const all: CEVSearchHit[] = Array.from({ length: 48 }, (_, index) => {
      const author = index % 2 ? 'assistant' : 'user';
      const lead = 'Earlier we compared starch, gelatin and plain emulsifying salts for texture. '.repeat(index % 3);
      const text = `${lead}Whisk in sodium citrate, about ${2 + (index % 4)}% of the cheese by weight, then add the cheese off the heat.`;
      return { ...HITS[0]!, id: `a${index}`, title: THREADS[[0, 1, 0, 2, 1, 0, 3, 2][index % 8]!]!, titleMarked: undefined, snippet: { text, marked: text.replace('sodium citrate', '<mark>sodium citrate</mark>') }, score: 1 / (61 + index), meta: { author } } as CEVSearchHit;
    }).filter((hit) => !role || (hit.meta as { author: string }).author === role);
    const limit = request.limit ?? 20;
    return { hits: all.slice(0, limit), total: all.length, hasMore: all.length > limit };
  });
